import hashlib
from datetime import datetime
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.models.vault import VaultFile
from app.models.fingerprint import DocumentFingerprint
from app.audit import audit_service


def compute_sha256_fingerprint(data: bytes) -> str:
    """Compute 64-character uppercase SHA-256 hex digest of raw byte data."""
    if not data:
        return ""
    return hashlib.sha256(data).hexdigest().upper()


def verify_file_fingerprint(
    db: Session,
    user_id: int,
    file_id: int,
    file_bytes: bytes,
    ip_address: str = "127.0.0.1",
    user_agent: str = None,
) -> Dict[str, Any]:
    """
    Verify raw file bytes against stored SHA-256 fingerprint for a vault file.
    
    Returns genuine match/mismatch comparison result and logs a verification receipt
    in `document_fingerprints` and `audit_logs`.
    """
    vault_file = db.query(VaultFile).filter(VaultFile.id == file_id, VaultFile.user_id == user_id).first()
    if not vault_file:
        raise ValueError("Vault file not found or access denied.")

    computed_hash = compute_sha256_fingerprint(file_bytes)
    stored_hash = (vault_file.sha256_hash or "").upper()

    # Match check: compare computed SHA-256 against stored hash
    is_match = bool(stored_hash and computed_hash == stored_hash)

    status = "VALID" if is_match else "TAMPERED"

    # 1. Store verification receipt in document_fingerprints
    fingerprint_rec = DocumentFingerprint(
        file_id=vault_file.id,
        hash_algorithm="SHA-256",
        fingerprint_hash=computed_hash,
        header_hmac=None,
        verification_status=status,
        verified_at=datetime.utcnow(),
    )
    db.add(fingerprint_rec)

    # 2. Log security audit event
    action = "FINGERPRINT_VERIFICATION_SUCCESS" if is_match else "FINGERPRINT_VERIFICATION_FAILED"
    details = (
        f"Fingerprint verification passed for file '{vault_file.original_name}' (SHA-256: {computed_hash[:16]}...)"
        if is_match
        else f"Fingerprint verification FAILED for file '{vault_file.original_name}'! Computed: {computed_hash[:16]}..., Expected: {stored_hash[:16]}..."
    )

    audit_service.log_security_event(
        db=db,
        action=action,
        user_id=user_id,
        resource_type="vault_file",
        resource_id=str(file_id),
        ip_address=ip_address,
        user_agent=user_agent,
        details=details,
        file_id=file_id,
    )

    db.commit()

    return {
        "is_match": is_match,
        "status": status,
        "computed_hash": computed_hash,
        "stored_hash": stored_hash,
        "file_id": vault_file.id,
        "original_name": vault_file.original_name,
        "verified_at": fingerprint_rec.verified_at.isoformat(),
    }


def get_file_fingerprint_history(db: Session, user_id: int, file_id: int) -> List[DocumentFingerprint]:
    """Retrieve historical fingerprint verification checks for a vault file."""
    vault_file = db.query(VaultFile).filter(VaultFile.id == file_id, VaultFile.user_id == user_id).first()
    if not vault_file:
        raise ValueError("Vault file not found or access denied.")

    return (
        db.query(DocumentFingerprint)
        .filter(DocumentFingerprint.file_id == file_id)
        .order_by(DocumentFingerprint.verified_at.desc())
        .all()
    )
