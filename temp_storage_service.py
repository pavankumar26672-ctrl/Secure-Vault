"""
Isolated Temporary File Storage & Auto-Cleanup Service
======================================================
Manages temporary files used during Quick Process mode.

Guarantees:
  - Files are stored in an isolated directory (`backend/temp_storage_data/`).
  - Files use random UUID filenames to hide original metadata on disk.
  - Overwrite protection via atomic open/write (`os.O_CREAT | os.O_EXCL | os.O_WRONLY`).
  - Cleanup functions delete temporary files immediately after processing or on error.
  - Periodic background cleanup purges any orphaned files older than 15 minutes.
"""

import os
import time
from pathlib import Path

TEMP_STORAGE_DIR = Path(__file__).resolve().parent.parent.parent / "temp_storage_data"


def _ensure_temp_storage_dir():
    """Ensure the temporary storage directory exists."""
    os.makedirs(TEMP_STORAGE_DIR, exist_ok=True)


def save_temp_file(file_uuid: str, data: bytes, suffix: str = ".tmp") -> str:
    """
    Atomically save raw bytes to an isolated temporary file on disk.

    Args:
        file_uuid: Unique identifier for the temp file.
        data: Byte content to store.
        suffix: File extension suffix (default: `.tmp`).

    Returns:
        Absolute string path of the saved temp file.

    Raises:
        FileExistsError: If a file with the same UUID already exists (overwrite prevention).
    """
    _ensure_temp_storage_dir()
    file_path = TEMP_STORAGE_DIR / f"{file_uuid}{suffix}"

    # Open with O_EXCL to ensure no existing file is overwritten
    fd = os.open(str(file_path), os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
    except Exception:
        # If write fails, attempt cleanup
        if file_path.exists():
            try:
                file_path.unlink()
            except OSError:
                pass
        raise

    return str(file_path)


def read_temp_file(storage_path: str) -> bytes:
    """Read raw bytes from a temporary storage file."""
    path = Path(storage_path)
    if not path.is_file():
        raise FileNotFoundError(f"Temporary storage file not found: {storage_path}")
    with open(path, "rb") as f:
        return f.read()


def delete_temp_file(storage_path: str) -> bool:
    """
    Delete a temporary storage file immediately.

    Returns:
        True if successfully deleted, False if file was already removed or missing.
    """
    if not storage_path:
        return False
    path = Path(storage_path)
    if path.is_file():
        try:
            path.unlink()
            return True
        except OSError:
            return False
    return False


def cleanup_expired_temp_files(max_age_minutes: int = 15) -> int:
    """
    Scan the temp_storage_data directory and delete any files older than `max_age_minutes`.

    Returns:
        Number of expired files cleaned up.
    """
    _ensure_temp_storage_dir()
    now = time.time()
    cutoff = now - (max_age_minutes * 60)
    deleted_count = 0

    try:
        for entry in os.scandir(TEMP_STORAGE_DIR):
            if entry.is_file():
                try:
                    stat = entry.stat()
                    # Use mtime (modification time) to determine age
                    if stat.st_mtime < cutoff:
                        os.unlink(entry.path)
                        deleted_count += 1
                except OSError:
                    pass
    except Exception:
        pass

    return deleted_count
