"""
Token Blocklist — In-Memory JWT Invalidation (Phase 4)
=======================================================
Strategy: Each JWT access token carries a unique `jti` (JWT ID) claim (uuid4).
On logout, the jti is added to `_blocked_jtis`. Subsequent requests with that
token are rejected even if the JWT signature is still valid.

Limitations of in-memory approach:
  - Blocklist is cleared on server restart (tokens become valid again until
    their natural `exp` expiry).
  - Does not scale across multiple server processes.

Phase upgrade path (Phase 7 / Security Phase):
  - Swap `_blocked_jtis` for a Redis SET with TTL matching ACCESS_TOKEN_EXPIRE_MINUTES.
  - Replace `block_token` / `is_token_blocked` bodies with Redis SADD / SISMEMBER.
  - No other code changes needed — all callers use these two functions.
"""

from threading import Lock

_blocked_jtis: set[str] = set()
_lock = Lock()


def block_token(jti: str) -> None:
    """
    Add a jti (JWT ID) to the blocklist.
    Called during account logout to invalidate the token server-side.
    """
    with _lock:
        _blocked_jtis.add(jti)


def is_token_blocked(jti: str) -> bool:
    """
    Return True if the given jti has been revoked (i.e., the user logged out).
    Called on every authenticated request by verify_access_token().
    """
    return jti in _blocked_jtis
