from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='auth-register'),
    path('login/', views.LoginView.as_view(), name='auth-login'),
    path('mfa/send-code/', views.MFASendCodeView.as_view(), name='auth-mfa-send-code'),
    path('mfa/verify/', views.MFAVerifyView.as_view(), name='auth-mfa-verify'),
    path('mfa/setup/email/', views.MFASetupEmailView.as_view(), name='auth-mfa-setup-email'),
    path('mfa/setup/totp/', views.MFASetupTOTPView.as_view(), name='auth-mfa-setup-totp'),
    path('mfa/setup/totp/confirm/', views.MFAConfirmTOTPView.as_view(), name='auth-mfa-confirm-totp'),
    path('mfa/recovery-codes/', views.RecoveryCodesView.as_view(), name='auth-recovery-codes'),
    path('mfa/recovery/use/', views.RecoveryCodeUseView.as_view(), name='auth-recovery-use'),
    path('trust-device/', views.TrustDeviceView.as_view(), name='auth-trust-device'),
    path('refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('logout/', views.LogoutView.as_view(), name='auth-logout'),
    path('me/', views.MeView.as_view(), name='auth-me'),
]
