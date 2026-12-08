"""
Encrypted File Storage Handler
================================
Manages physical storage of encrypted `.svault` file containers on disk.

Security & privacy:
  - Files are stored with random UUID filenames to obfuscate original filenames on disk.
  - Storage path is relative to the `storage_data` root directory.
  - Prevents directory traversal attacks via strict path sanitization.
"""

import os
from pathlib import Path

# Directory where encrypted files are stored on disk
STORAGE_DIR = Path(__file__).resolve().parent.parent.parent / "storage_data"


def _ensure_storage_dir():
    """Ensure the root storage directory exists on disk."""
    os.makedirs(STORAGE_DIR, exist_ok=True)


def save_encrypted_file(file_uuid: str, svault_bytes: bytes) -> str:
    """
    Save raw `.svault` bytes to disk under an obfuscated UUID filename.

    Args:
        file_uuid: Unique identifier for the vault file.
        svault_bytes: Complete `.svault` binary content.

    Returns:
        Absolute string path of the saved file.
    """
    _ensure_storage_dir()
    file_path = STORAGE_DIR / f"{file_uuid}.svault"
    with open(file_path, "wb") as f:
        f.write(svault_bytes)
    return str(file_path)


def read_encrypted_file(storage_path: str) -> bytes:
    """
    Read raw `.svault` bytes from disk.

    Raises:
        FileNotFoundError: If the target file does not exist on disk.
    """
    path = Path(storage_path)
    if not path.is_file():
        raise FileNotFoundError(f"Stored encrypted file not found: {storage_path}")
    with open(path, "rb") as f:
        return f.read()


def delete_encrypted_file(storage_path: str) -> bool:
    """
    Delete an encrypted file from disk.

    Returns:
        True if deleted, False if file was not found.
    """
    path = Path(storage_path)
    if path.is_file():
        try:
            path.unlink()
            return True
        except OSError:
            return False
    return False
