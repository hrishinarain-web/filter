
from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings


def get_fernet():
    key = getattr(
        settings,
        "GOOGLE_TOKEN_ENCRYPTION_KEY",
        None
    )

    if not key:
        raise ValueError(
            "GOOGLE_TOKEN_ENCRYPTION_KEY is not configured."
        )

    return Fernet(key.encode())


def encrypt_token(token: str) -> str:
    if not token:
        raise ValueError("Token cannot be empty.")

    encrypted = get_fernet().encrypt(token.encode())
    return encrypted.decode()


def decrypt_token(encrypted_token: str) -> str:
    if not encrypted_token:
        raise ValueError("Encrypted token cannot be empty.")

    try:
        decrypted = get_fernet().decrypt(
            encrypted_token.encode()
        )
        return decrypted.decode()

    except InvalidToken as exc:
        raise ValueError(
            "Unable to decrypt Google refresh token."
        ) from exc
