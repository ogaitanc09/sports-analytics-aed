from django.contrib import admin
from .models import AccessLog


@admin.register(AccessLog)
class AccessLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'ip_address', 'was_successful', 'mfa_method', 'created_at']
    list_filter = ['action', 'was_successful', 'mfa_method', 'created_at']
    search_fields = ['user__email', 'ip_address']
    readonly_fields = ['created_at']
