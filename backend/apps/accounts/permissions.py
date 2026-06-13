from rest_framework.permissions import BasePermission


class IsMFAEnabled(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_mfa_enabled


class IsNotMFAEnabled(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and not request.user.is_mfa_enabled
