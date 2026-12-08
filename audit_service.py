from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from app.models.audit import AuditLog

# Event action constants
ACTION_USER_REGISTERED = "USER_REGISTERED"
ACTION_LOGIN_SUCCESS = "LOGIN_SUCCESS"
ACTION_LOGIN_FAILED = "LOGIN_FAILED"
ACTION_LOGIN_LOCKOUT = "LOGIN_LOCKOUT"
ACTION_FILE_ENCRYPTED = "FILE_ENCRYPTED"
ACTION_FILE_DECRYPTED = "FILE_DECRYPTED"
ACTION_WRONG_PASSWORD_ATTEMPT = "WRONG_PASSWORD_ATTEMPT"
ACTION_TAMPERING_DETECTED = "TAMPERING_DETECTED"
ACTION_VAULT_FILE_UPLOADED = "VAULT_FILE_UPLOADED"
ACTION_VAULT_FILE_DOWNLOADED = "VAULT_FILE_DOWNLOADED"
ACTION_VAULT_FILE_DECRYPTED = "VAULT_FILE_DECRYPTED"
ACTION_VAULT_FILE_DELETED = "VAULT_FILE_DELETED"
ACTION_QUICK_PROCESS = "QUICK_PROCESS"

# Document Timeline Specific Action Constants
ACTION_FINGERPRINT_VERIFIED = "FINGERPRINT_VERIFICATION_SUCCESS"
ACTION_FINGERPRINT_TAMPERED = "FINGERPRINT_VERIFICATION_MISMATCH"
ACTION_SENSITIVE_DATA_SCANNED = "SENSITIVE_DATA_SCANNED"
ACTION_FILE_REDACTED = "FILE_REDACTED"
ACTION_DIGITAL_SIGNATURE_CREATED = "DIGITAL_SIGNATURE_CREATED"
ACTION_FILE_SHARED = "FILE_SHARED"
ACTION_SHARE_ACCESSED = "SHARE_ACCESSED"
ACTION_SHARE_REVOKED = "SHARE_REVOKED"


def log_security_event(
    db: Session,
    action: str,
    user_id: Optional[int] = None,
    resource_type: Optional[str] = None,
    resource_id: Optional[str] = None,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
    details: Optional[str] = None,
    file_id: Optional[int] = None,
) -> AuditLog:
    """
    Record an immutable security audit event in the database.
    CRITICAL RULE: Passwords, plaintext data, and encryption keys MUST NEVER be logged.
    """
    log_entry = AuditLog(
        user_id=user_id,
        file_id=file_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        user_agent=user_agent,
        details=details,
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry


def get_user_audit_logs(db: Session, user_id: int, limit: int = 50) -> List[AuditLog]:
    """Retrieve recent audit logs for a user, ordered chronologically descending."""
    return (
        db.query(AuditLog)
        .filter(AuditLog.user_id == user_id)
        .order_by(desc(AuditLog.created_at))
        .limit(limit)
        .all()
    )


def get_document_timeline_events(db: Session, user_id: int, file_id: int, limit: int = 100) -> List[AuditLog]:
    """
    Retrieve audit timeline events specifically associated with a single document.
    Filtered by file_id OR resource_id == str(file_id).
    Does NOT modify or impact account-wide audit logs.
    """
    return (
        db.query(AuditLog)
        .filter(
            AuditLog.user_id == user_id,
            or_(AuditLog.file_id == file_id, AuditLog.resource_id == str(file_id)),
        )
        .order_by(desc(AuditLog.created_at))
        .limit(limit)
        .all()
    )

