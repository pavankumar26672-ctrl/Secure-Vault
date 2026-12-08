import time
from typing import Tuple, Dict

# In-memory storage for login attempt tracking
# Key: "ip:identifier" -> {"count": int, "window_start": float, "lockout_until": float}
_attempts_store: Dict[str, Dict] = {}

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_DURATION_SECONDS = 900  # 15 minutes
WINDOW_DURATION_SECONDS = 900   # 15 minutes window


def _get_key(ip: str, identifier: str) -> str:
    clean_id = (identifier or "").strip().lower()
    clean_ip = (ip or "127.0.0.1").strip()
    return f"{clean_ip}:{clean_id}"


def check_rate_limit(ip: str, identifier: str) -> Tuple[bool, int]:
    """
    Check if the given IP/identifier combination is currently locked out.

    Returns:
        (is_locked: bool, seconds_remaining: int)
    """
    key = _get_key(ip, identifier)
    now = time.time()

    record = _attempts_store.get(key)
    if not record:
        return False, 0

    lockout_until = record.get("lockout_until", 0)
    if now < lockout_until:
        seconds_left = int(lockout_until - now)
        return True, max(1, seconds_left)

    # Window expired — reset if past window
    window_start = record.get("window_start", 0)
    if now - window_start > WINDOW_DURATION_SECONDS:
        _attempts_store.pop(key, None)

    return False, 0


def record_failed_attempt(ip: str, identifier: str) -> Tuple[int, bool, int]:
    """
    Record a failed login attempt.

    Returns:
        (failed_count: int, is_now_locked: bool, seconds_locked: int)
    """
    key = _get_key(ip, identifier)
    now = time.time()

    record = _attempts_store.get(key)
    if not record or (now - record.get("window_start", 0) > WINDOW_DURATION_SECONDS):
        record = {"count": 1, "window_start": now, "lockout_until": 0}
    else:
        record["count"] += 1

    is_now_locked = False
    seconds_locked = 0

    if record["count"] >= MAX_FAILED_ATTEMPTS:
        record["lockout_until"] = now + LOCKOUT_DURATION_SECONDS
        is_now_locked = True
        seconds_locked = LOCKOUT_DURATION_SECONDS

    _attempts_store[key] = record
    return record["count"], is_now_locked, seconds_locked


def reset_attempts(ip: str, identifier: str) -> None:
    """Reset attempt counter upon successful login."""
    key = _get_key(ip, identifier)
    _attempts_store.pop(key, None)
