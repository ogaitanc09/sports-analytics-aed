from django.contrib import admin
from .models import User, MFAMethod, RecoveryCode, TrustedDevice


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'is_active', 'is_mfa_enabled', 'is_staff', 'last_login']
    search_fields = ['email']
    list_filter = ['is_active', 'is_mfa_enabled', 'is_staff']


@admin.register(MFAMethod)
class MFAMethodAdmin(admin.ModelAdmin):
    list_display = ['user', 'method_type', 'is_active']
    list_filter = ['method_type', 'is_active']


@admin.register(RecoveryCode)
class RecoveryCodeAdmin(admin.ModelAdmin):
    list_display = ['user', 'is_used', 'created_at', 'expires_at']
    list_filter = ['is_used']


@admin.register(TrustedDevice)
class TrustedDeviceAdmin(admin.ModelAdmin):
    list_display = ['user', 'device_name', 'ip_address', 'expires_at']
