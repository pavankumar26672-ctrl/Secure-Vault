import uuid
from datetime import datetime, timedelta
from typing import Optional, Any
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.config import settings

# ---------------------------------------------------------------------------
# Account Password Hashing — Argon2id
# NOTE: This is for ACCOUNT authentication only.
#       File encryption key derivation uses a completely separate KDF pipeline
#       (Phase 5). Never mix account_pwd_context with file encryption logic.
# ---------------------------------------------------------------------------
account_pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_account_password(password: str) -> str:
    """
    Hash an ACCOUNT login password using Argon2id for secure storage.
    Distinct from any file-encryption key derivation done in Phase 5+.
    """
    return account_pwd_context.hash(password)


def verify_account_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain-text account login password against its stored Argon2id hash.
    """
    return account_pwd_context.verify(plain_password, hashed_password)


# ---------------------------------------------------------------------------
# JWT Access Tokens
# Each token carries a `jti` (JWT ID) uuid4 for logout invalidation.
# See app/auth/token_blocklist.py for the revocation strategy.
# ---------------------------------------------------------------------------

def create_access_token(subject: Any, expires_delta: Optional[timedelta] = None) -> str:
    """
    Generate a signed JWT access token for user authentication.
    Includes a unique `jti` claim so the token can be revoked on logout.
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "iat": datetime.utcnow(),
        "jti": str(uuid.uuid4()),   # Unique token ID — used for blocklist invalidation
    }
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def verify_access_token(token: str) -> Optional[dict]:
    """
    Verify and decode a signed JWT access token.

    Returns the payload dict if the token is valid and not revoked.
    Returns None if:
      - The token is expired or has an invalid signature
      - The token's jti appears in the in-memory blocklist (logged-out token)
    """
    # Import here to avoid circular imports at module load time
    from app.auth.token_blocklist import is_token_blocked

    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except JWTError:
        return None

    # Reject tokens that have been explicitly revoked via logout
    jti = payload.get("jti")
    if jti and is_token_blocked(jti):
        return None

    return payload
