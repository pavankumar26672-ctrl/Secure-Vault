"""
File Decryption Service
========================
Handles unpacking .svault file containers, deriving AES-256 keys using the KDF
parameters stored in the header, and decrypting the payload with AES-256-GCM.

Security guarantees:
  - Header parameters (salt, time_cost, memory_cost, etc.) are read directly from
    the container — works even if default parameters change in future releases.
  - Wrong password and tampered ciphertext return identical error messages
    ("Incorrect password or file has been tampered with") to avoid decryption oracles.
  - File encryption password is NEVER logged, stored, or returned.
"""

from typing import NamedTuple
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag

from app.encryption.svault_format import SvaultHeader, unpack_svault
from app.encryption.key_derivation_service import derive_file_encryption_key


class DecryptedResult(NamedTuple):
    plaintext: bytes
    original_filename: str
    mime_type: str
    header: SvaultHeader


class DecryptionError(Exception):
    """Raised when decryption fails due to invalid password or tampered payload."""
    pass


def inspect_svault_header(svault_data: bytes) -> SvaultHeader:
    """
    Unpack and return the header metadata of an .svault file container.

    Does NOT require a password — reads unencrypted metadata fields (salt, nonce,
    filename, MIME, KDF parameters). Useful for UI inspection and previewing.

    Args:
        svault_data: Complete bytes of an .svault file.

    Returns:
        SvaultHeader dataclass instance.

    Raises:
        ValueError: If file is not a valid .svault container.
    """
    header, _ = unpack_svault(svault_data)
    return header


def decrypt_file(svault_data: bytes, file_encryption_password: str) -> DecryptedResult:
    """
    Decrypt an .svault file and return the original plaintext and metadata.

    Args:
        svault_data: Raw bytes of the .svault file container.
        file_encryption_password: User-supplied file encryption password.

    Returns:
        DecryptedResult(plaintext, original_filename, mime_type, header)

    Raises:
        ValueError: If the file format is invalid or corrupted.
        DecryptionError: If the password is wrong or ciphertext/tag is tampered.
    """
    header, ciphertext_with_tag = unpack_svault(svault_data)

    # 1. Derive AES key using Argon2id with parameters stored in header
    key = derive_file_encryption_key(
        file_encryption_password=file_encryption_password,
        salt=header.salt,
        time_cost=header.time_cost,
        memory_cost=header.memory_cost,
        parallelism=header.parallelism,
        key_len=header.key_len,
    )

    # 2. Decrypt with AES-256-GCM
    aesgcm = AESGCM(key)
    try:
        plaintext = aesgcm.decrypt(header.nonce, ciphertext_with_tag, None)
    except InvalidTag:
        raise DecryptionError("Incorrect password or file has been tampered with.")

    return DecryptedResult(
        plaintext=plaintext,
        original_filename=header.original_filename,
        mime_type=header.mime_type,
        header=header,
    )
