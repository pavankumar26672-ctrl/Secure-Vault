"""
File Encryption Service
========================
High-level service: given a file's raw bytes + a file encryption password,
produces a self-contained .svault encrypted file.

Security guarantees:
  - Fresh random 32-byte salt per encryption (Argon2id KDF unique per file)
  - Fresh random 12-byte nonce per encryption (AES-GCM unique per file)
  - AES-256-GCM authenticated encryption (integrity + confidentiality)
  - File encryption password is NEVER logged, stored, or returned
  - Password is discarded as soon as the derived key is produced
  - Derived key bytes are used immediately and not persisted

Max file size: 50 MB enforced by the route layer (in-memory encryption).
Streaming encryption for larger files is planned for Phase 6+ (vault).
"""

import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.encryption.key_derivation_service import (
    derive_file_encryption_key,
    generate_file_encryption_salt,
    ARGON2ID_DEFAULTS,
)
from app.encryption.svault_format import SvaultHeader, pack_svault

MAX_FILE_BYTES = 50 * 1024 * 1024  # 50 MB hard limit


def encrypt_file(
    plaintext: bytes,
    original_filename: str,
    mime_type: str,
    file_encryption_password: str,
) -> bytes:
    """
    Encrypt a file and return its .svault container bytes.

    This is the primary entry point for file encryption. Every call produces
    a unique output because fresh random salt and nonce are generated each time,
    even for identical inputs (plaintext, filename, password).

    Args:
        plaintext: Raw bytes of the file to encrypt.
        original_filename: The original filename including extension (e.g. "photo.jpg").
                           Stored in the .svault header; restored on decryption.
        mime_type: MIME type string (e.g. "image/jpeg"). Stored in header.
        file_encryption_password: The user-supplied file encryption password.
            NOT the account login password — entirely separate concept.

    Returns:
        Complete .svault file bytes, ready to be written to disk or sent as a
        download. The password is not derivable from these bytes.

    Raises:
        ValueError: If plaintext exceeds MAX_FILE_BYTES (50 MB).
    """
    if len(plaintext) > MAX_FILE_BYTES:
        raise ValueError(
            f"File too large for in-memory encryption: {len(plaintext)} bytes "
            f"(maximum {MAX_FILE_BYTES} bytes / 50 MB). "
            "Streaming encryption for larger files is coming in a future phase."
        )

    # ── 1. Generate fresh random salt and nonce ───────────────────────────
    salt = generate_file_encryption_salt()        # 32 random bytes
    nonce = os.urandom(12)                        # 12 random bytes (AES-GCM)

    # ── 2. Derive AES-256 key from the file encryption password ──────────
    #    Password is used here and discarded — never stored or returned.
    key = derive_file_encryption_key(
        file_encryption_password=file_encryption_password,
        salt=salt,
        time_cost=ARGON2ID_DEFAULTS.time_cost,
        memory_cost=ARGON2ID_DEFAULTS.memory_cost,
        parallelism=ARGON2ID_DEFAULTS.parallelism,
        key_len=ARGON2ID_DEFAULTS.key_len,
    )

    # ── 3. Encrypt with AES-256-GCM ──────────────────────────────────────
    #    AESGCM.encrypt() returns ciphertext + 16-byte GCM auth tag appended.
    #    additional_data=None means no AAD (header HMAC is planned for Phase 7).
    aesgcm = AESGCM(key)
    ciphertext_with_tag = aesgcm.encrypt(nonce, plaintext, None)

    # Key bytes are no longer needed — Python GC will collect them.
    # Explicit zeroing is not done here (CPython doesn't guarantee it anyway).

    # ── 4. Build and serialise the .svault header ─────────────────────────
    header = SvaultHeader(
        version=0x01,
        kdf_id=ARGON2ID_DEFAULTS.kdf_id,
        salt=salt,
        time_cost=ARGON2ID_DEFAULTS.time_cost,
        memory_cost=ARGON2ID_DEFAULTS.memory_cost,
        parallelism=ARGON2ID_DEFAULTS.parallelism,
        key_len=ARGON2ID_DEFAULTS.key_len,
        nonce=nonce,
        original_filename=original_filename,
        mime_type=mime_type,
    )

    return pack_svault(header, ciphertext_with_tag)
