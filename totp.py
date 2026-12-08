import base64
import hashlib
import hmac
import os
import struct
import time
from typing import Tuple


def generate_totp_secret() -> str:
    """Generate a random 32-character Base32 TOTP secret (20 bytes)."""
    random_bytes = os.urandom(20)
    return base64.b32encode(random_bytes).decode("utf-8").replace("=", "")


def get_totp_uri(secret: str, account_name: str, issuer: str = "SecureVault") -> str:
    """Generate an otpauth:// provisioning URI for authenticator app QR code rendering."""
    clean_secret = secret.strip().upper()
    return f"otpauth://totp/{issuer}:{account_name}?secret={clean_secret}&issuer={issuer}&algorithm=SHA1&digits=6&period=30"


def generate_totp_code_for_time(secret: str, for_time: float) -> str:
    """Generate a 6-digit TOTP code for a specific timestamp using RFC 6238 HMAC-SHA1 algorithm."""
    # Base32 decode with padding
    secret_clean = secret.strip().upper()
    missing_padding = len(secret_clean) % 8
    if missing_padding:
        secret_clean += "=" * (8 - missing_padding)

    secret_bytes = base64.b32decode(secret_clean)
    interval = int(for_time // 30)

    # Pack 64-bit big-endian integer interval
    msg = struct.pack(">Q", interval)
    h = hmac.new(secret_bytes, msg, hashlib.sha1).digest()

    # Dynamic truncation
    offset = h[-1] & 0x0F
    binary = struct.unpack(">I", h[offset : offset + 4])[0] & 0x7FFFFFFF
    otp = binary % 1000000
    return f"{otp:06d}"


def verify_totp_code(secret: str, code: str, window: int = 1) -> bool:
    """
    Verify a 6-digit TOTP code against a Base32 secret.
    Allows ±1 window drift (±30 seconds) to account for client clock skew.
    """
    if not secret or not code:
        return False

    clean_code = code.strip()
    if len(clean_code) != 6 or not clean_code.isdigit():
        return False

    now = time.time()
    for i in range(-window, window + 1):
        test_time = now + (i * 30)
        expected_code = generate_totp_code_for_time(secret, test_time)
        if hmac.compare_digest(expected_code, clean_code):
            return True

    return False
