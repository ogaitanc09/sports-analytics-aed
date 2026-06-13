import secrets
import pyotp
import qrcode
import base64
from io import BytesIO
from cryptography.fernet import Fernet
from django.conf import settings


def generate_totp_secret() -> str:
    return pyotp.random_base32()


def get_totp_uri(secret: str, email: str, issuer: str = 'SportAnalysis') -> str:
    totp = pyotp.TOTP(secret)
    return totp.provisioning_uri(name=email, issuer_name=issuer)


def generate_qr_base64(uri: str) -> str:
    qr = qrcode.make(uri)
    buffer = BytesIO()
    qr.save(buffer, format='PNG')
    buffer.seek(0)
    return base64.b64encode(buffer.getvalue()).decode()


def verify_totp(secret: str, code: str) -> bool:
    totp = pyotp.TOTP(secret)
    return totp.verify(code, valid_window=1)


def generate_recovery_codes(count: int = 10) -> list[str]:
    return [secrets.token_hex(6) for _ in range(count)]


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def generate_device_token() -> str:
    return secrets.token_urlsafe(48)


def get_encryption_key() -> bytes:
    key = getattr(settings, 'ENCRYPTION_KEY', None)
    if key:
        return key.encode() if isinstance(key, str) else key
    return Fernet.generate_key()


def encrypt_secret(secret: str) -> str:
    key = get_encryption_key()
    f = Fernet(key)
    return f.encrypt(secret.encode()).decode()


def decrypt_secret(encrypted: str) -> str:
    key = get_encryption_key()
    f = Fernet(key)
    return f.decrypt(encrypted.encode()).decode()
