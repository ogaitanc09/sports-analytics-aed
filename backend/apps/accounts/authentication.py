from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.utils import timezone
from .models import TrustedDevice


class MFAAwareJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        result = super().authenticate(request)
        if result is None:
            return None
        user, validated_token = result

        trusted_token = request.COOKIES.get('trusted_device')
        if trusted_token:
            try:
                device = TrustedDevice.objects.get(
                    user=user,
                    token_hash=trusted_token,
                    expires_at__gt=timezone.now(),
                )
                device.last_used_at = timezone.now()
                device.save(update_fields=['last_used_at'])
            except TrustedDevice.DoesNotExist:
                pass

        return user, validated_token
