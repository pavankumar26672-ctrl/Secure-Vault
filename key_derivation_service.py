"""
File Encryption Key Derivation Service
=======================================
Derives AES-256 keys from file encryption passwords using Argon2id.

IMPORTANT — Conceptual separation:
  - This module is for FILE ENCRYPTION passwords only.
  - Account (login) password hashing is handled separately in
    app/utils/security.py using passlib's CryptContext (Phase 4).
  - These two pipelines are entirely independent. Never mix them.

KDF choice: Argon2id (RFC 9106) — winner of the Password Hashing Competition.
Uses argon2-cffi's low-level API (hash_secret_raw) for raw key bytes output,
as opposed to the encoded string format used for password storage.

Default parameters meet OWASP's 2024 minimum recommendations for Argon2id:
  time_cost=3, memory_cost=65536 (64 MB), parallelism=4, key_len=32 (256-bit)
"""

import os
from typing import NamedTuple
from argon2.low_level import hash_secret_raw, Type


# ---------------------------------------------------------------------------
# Argon2id parameters for file encryption key derivation
# Stored in every .svault header so they can evolve without breaking old files.
# ---------------------------------------------------------------------------
class _Argon2idDefaults(NamedTuple):
    time_cost: int    # number of iterations
    memory_cost: int  # memory in kibibytes (65536 = 64 MB)
    parallelism: int  # degree of parallelism
    key_len: int      # derived key length in bytes (32 = AES-256)
    kdf_id: int       # .svault KDF_ID byte (0x01 = Argon2id)


ARGON2ID_DEFAULTS = _Argon2idDefaults(
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    key_len=32,
    kdf_id=0x01,
)

SALT_LEN = 32  # bytes — fixed for all .svault files


def generate_file_encryption_salt() -> bytes:
    """
    Generate a fresh cryptographically random 32-byte salt for file encryption.
    Must be called once per encryption operation — never reuse salts.
    """
    return os.urandom(SALT_LEN)


def derive_file_encryption_key(
    file_encryption_password: str,
    salt: bytes,
    time_cost: int = ARGON2ID_DEFAULTS.time_cost,
    memory_cost: int = ARGON2ID_DEFAULTS.memory_cost,
    parallelism: int = ARGON2ID_DEFAULTS.parallelism,
    key_len: int = ARGON2ID_DEFAULTS.key_len,
) -> bytes:
    """
    Derive a raw AES key from a file encryption password using Argon2id.

    Parameters:
        file_encryption_password: The user-supplied file encryption password.
            This is NOT the account login password.
        salt: A random 32-byte salt (generated per encryption operation).
        time_cost, memory_cost, parallelism: Argon2id tuning parameters.
            These are read back from the .svault header during decryption,
            so they may differ across files if parameters change over time.
        key_len: Desired key length in bytes (32 = AES-256).

    Returns:
        Raw key bytes of length `key_len`, suitable for use as an AES-256 key.

    Security note:
        The returned key bytes are sensitive. Callers must not log, persist,
        or transmit them. Use immediately and let them be garbage-collected.
    """
    return hash_secret_raw(
        secret=file_encryption_password.encode("utf-8"),
        salt=salt,
        time_cost=time_cost,
        memory_cost=memory_cost,
        parallelism=parallelism,
        hash_len=key_len,
        type=Type.ID,  # Argon2id (hybrid of Argon2i and Argon2d)
    )
