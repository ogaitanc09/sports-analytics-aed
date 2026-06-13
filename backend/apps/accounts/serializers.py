from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['email', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError('Las contrasenas no coinciden')
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(email=data['email'], password=data['password'])
        if not user:
            raise serializers.ValidationError('Credenciales invalidas')
        if not user.is_active:
            raise serializers.ValidationError('Cuenta desactivada')
        data['user'] = user
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'is_mfa_enabled', 'last_login', 'created_at']
        read_only_fields = ['id', 'is_mfa_enabled', 'last_login', 'created_at']


class MFAVerifySerializer(serializers.Serializer):
    session_token = serializers.CharField()
    code = serializers.CharField(max_length=6, min_length=6)
    method = serializers.ChoiceField(choices=['email', 'totp'])


class MFASendCodeSerializer(serializers.Serializer):
    session_token = serializers.CharField()


class MFASetupEmailSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)


class MFASetupTOTPSerializer(serializers.Serializer):
    pass


class MFAConfirmTOTPSerializer(serializers.Serializer):
    secret = serializers.CharField()
    code = serializers.CharField(max_length=6, min_length=6)


class RecoveryCodeUseSerializer(serializers.Serializer):
    code = serializers.CharField()


class TrustDeviceSerializer(serializers.Serializer):
    device_name = serializers.CharField(required=False, allow_blank=True)
