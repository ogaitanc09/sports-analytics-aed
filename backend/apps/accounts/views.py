from django.contrib.auth import login
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from datetime import timedelta
import hashlib

from .models import User, MFAMethod, RecoveryCode, TrustedDevice
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    MFAVerifySerializer, MFASendCodeSerializer, MFASetupEmailSerializer,
    MFAConfirmTOTPSerializer, RecoveryCodeUseSerializer, TrustDeviceSerializer,
)
from .throttles import LoginRateThrottle, MFARateThrottle
from .utils import (
    generate_totp_secret, get_totp_uri, generate_qr_base64,
    verify_totp, generate_recovery_codes, generate_session_token,
    generate_device_token, encrypt_secret, decrypt_secret,
)
from ..audit.models import AccessLog

SESSION_TOKENS = {}


def custom_exception_handler(exc, context):
    from rest_framework.views import exception_handler
    response = exception_handler(exc, context)
    if response is not None:
        response.data = {
            'error': response.data.get('detail', str(exc)),
        }
    return response


def _log_access(user, action, request, mfa_method='NONE', success=True, reason=''):
    AccessLog.objects.create(
        user=user,
        action=action,
        ip_address=request.META.get('REMOTE_ADDR', ''),
        user_agent=request.META.get('HTTP_USER_AGENT', ''),
        mfa_method=mfa_method,
        was_successful=success,
        failure_reason=reason,
    )


def _get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {'id': str(user.id), 'email': user.email},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']

        if not user.is_mfa_enabled:
            tokens = _get_tokens_for_user(user)
            login(request, user)
            user.last_login = timezone.now()
            user.save(update_fields=['last_login'])
            _log_access(user, 'LOGIN', request)
            return Response({
                'mfa_required': False,
                **tokens,
                'user': UserSerializer(user).data,
            })

        session_token = generate_session_token()
        SESSION_TOKENS[session_token] = {
            'user_id': str(user.id),
            'expires': timezone.now() + timedelta(minutes=5),
        }

        mfa_methods = list(
            user.mfa_methods.filter(is_active=True)
            .values_list('method_type', flat=True)
        )

        return Response({
            'mfa_required': True,
            'mfa_methods': mfa_methods,
            'session_token': session_token,
        })


class MFASendCodeView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [MFARateThrottle]

    def post(self, request):
        serializer = MFASendCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        session = SESSION_TOKENS.get(serializer.validated_data['session_token'])
        if not session or timezone.now() > session['expires']:
            return Response({'error': 'Sesion invalida o expirada'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(id=session['user_id'])
        except User.DoesNotExist:
            return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)

        code = generate_session_token()[:6]
        SESSION_TOKENS[serializer.validated_data['session_token']]['mfa_code'] = code

        mfa_method = user.mfa_methods.filter(method_type='email', is_active=True).first()
        email_to = mfa_method.email if mfa_method and mfa_method.email else user.email

        send_mail(
            subject='Tu codigo de verificacion - Sport Analysis',
            message=f'Tu codigo de verificacion es: {code}\n\nValido por 5 minutos.',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email_to],
            fail_silently=False,
        )

        return Response({'message': 'Codigo enviado al correo'})


class MFAVerifyView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [MFARateThrottle]

    def post(self, request):
        serializer = MFAVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        session = SESSION_TOKENS.get(serializer.validated_data['session_token'])
        if not session or timezone.now() > session['expires']:
            return Response({'error': 'Sesion invalida o expirada'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(id=session['user_id'])
        except User.DoesNotExist:
            return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)

        method = serializer.validated_data['method']
        code = serializer.validated_data['code']
        is_valid = False

        if method == 'email':
            is_valid = session.get('mfa_code') == code
            if is_valid:
                del session['mfa_code']
        elif method == 'totp':
            mfa = user.mfa_methods.filter(method_type='totp', is_active=True).first()
            if mfa and mfa.secret_key:
                secret = decrypt_secret(mfa.secret_key)
                is_valid = verify_totp(secret, code)

        if not is_valid:
            _log_access(user, 'MFA_FAILED', request, mfa_method=method.upper(), success=False)
            return Response({'error': 'Codigo invalido'}, status=status.HTTP_401_UNAUTHORIZED)

        del SESSION_TOKENS[serializer.validated_data['session_token']]
        tokens = _get_tokens_for_user(user)
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])

        _log_access(user, 'MFA_SUCCESS', request, mfa_method=method.upper())

        return Response({
            **tokens,
            'user': UserSerializer(user).data,
        })


class MFASetupEmailView(APIView):
    def post(self, request):
        serializer = MFASetupEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data.get('email', request.user.email)
        MFAMethod.objects.update_or_create(
            user=request.user,
            method_type='email',
            defaults={'is_active': True, 'email': email},
        )
        request.user.is_mfa_enabled = True
        request.user.save(update_fields=['is_mfa_enabled'])

        return Response({'success': True})


class MFASetupTOTPView(APIView):
    def get(self, request):
        secret = generate_totp_secret()
        uri = get_totp_uri(secret, request.user.email)
        qr = generate_qr_base64(uri)

        return Response({
            'secret': secret,
            'qr_code': f'data:image/png;base64,{qr}',
            'uri': uri,
        })


class MFAConfirmTOTPView(APIView):
    def post(self, request):
        serializer = MFAConfirmTOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if not verify_totp(serializer.validated_data['secret'], serializer.validated_data['code']):
            return Response({'error': 'Codigo invalido'}, status=status.HTTP_400_BAD_REQUEST)

        encrypted = encrypt_secret(serializer.validated_data['secret'])
        MFAMethod.objects.update_or_create(
            user=request.user,
            method_type='totp',
            defaults={'is_active': True, 'secret_key': encrypted},
        )
        request.user.is_mfa_enabled = True
        request.user.save(update_fields=['is_mfa_enabled'])

        return Response({'success': True})


class RecoveryCodesView(APIView):
    def get(self, request):
        codes = generate_recovery_codes()
        expiry = timezone.now() + timedelta(days=180)

        RecoveryCode.objects.filter(user=request.user).delete()

        recovery_objs = []
        for code in codes:
            code_hash = hashlib.sha256(code.encode()).hexdigest()
            recovery_objs.append(RecoveryCode(
                user=request.user,
                code_hash=code_hash,
                expires_at=expiry,
            ))
        RecoveryCode.objects.bulk_create(recovery_objs)

        return Response({'codes': codes})


class RecoveryCodeUseView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [MFARateThrottle]

    def post(self, request):
        serializer = RecoveryCodeUseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code_hash = hashlib.sha256(serializer.validated_data['code'].encode()).hexdigest()
        try:
            recovery = RecoveryCode.objects.get(
                code_hash=code_hash, is_used=False, expires_at__gt=timezone.now()
            )
        except RecoveryCode.DoesNotExist:
            return Response({'error': 'Codigo invalido o ya usado'}, status=status.HTTP_400_BAD_REQUEST)

        recovery.is_used = True
        recovery.used_at = timezone.now()
        recovery.save()

        user = recovery.user
        tokens = _get_tokens_for_user(user)
        _log_access(user, 'MFA_SUCCESS', request, mfa_method='RECOVERY')

        return Response(tokens)


class TrustDeviceView(APIView):
    def post(self, request):
        serializer = TrustDeviceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        token = generate_device_token()
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        TrustedDevice.objects.create(
            user=request.user,
            token_hash=token_hash,
            device_name=serializer.validated_data.get('device_name', ''),
            ip_address=request.META.get('REMOTE_ADDR', ''),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            expires_at=timezone.now() + timedelta(days=30),
        )

        response = Response({'message': 'Dispositivo registrado'})
        response.set_cookie(
            key='trusted_device',
            value=token,
            max_age=30 * 24 * 3600,
            httponly=True,
            secure=not settings.DEBUG,
            samesite='Lax',
        )
        return response


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass

        _log_access(request.user, 'LOGOUT', request)

        response = Response({'message': 'Sesion cerrada'})
        response.delete_cookie('trusted_device')
        return response


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user
