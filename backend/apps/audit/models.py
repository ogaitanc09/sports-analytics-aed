from django.db import models
from apps.accounts.models import User


class AccessLog(models.Model):
    ACTION_CHOICES = [
        ('LOGIN', 'Inicio de sesion'),
        ('MFA_CHALLENGE', 'Desafio MFA'),
        ('MFA_SUCCESS', 'MFA exitoso'),
        ('MFA_FAILED', 'MFA fallido'),
        ('LOGOUT', 'Cierre de sesion'),
        ('FAILED_LOGIN', 'Inicio de sesion fallido'),
    ]

    MFA_METHOD_CHOICES = [
        ('EMAIL', 'Correo'),
        ('TOTP', 'Google Authenticator'),
        ('RECOVERY', 'Codigo de recuperacion'),
        ('NONE', 'Ninguno'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='access_logs', null=True, blank=True)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    mfa_method = models.CharField(max_length=10, choices=MFA_METHOD_CHOICES, default='NONE')
    was_successful = models.BooleanField(default=True)
    failure_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Registro de acceso'
        verbose_name_plural = 'Registros de acceso'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.get_action_display()} - {self.user or "Anon"} - {self.created_at}'
