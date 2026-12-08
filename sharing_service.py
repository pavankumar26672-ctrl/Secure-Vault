import secrets
from datetime import datetime, timedelta
from typing import Optional, List, Tuple
from sqlalchemy.orm import Session

from app.models.sharing import FileShare
from app.models.vault import VaultFile
from app.storage.storage_service import read_encrypted_file
from app.decryption.decryption_service import decrypt_file, DecryptedResult


def create_file_share(
    db: Session,
    owner_id: int,
    file_id: int,
    recipient_email: Optional[str] = None,
    expires_in_days: Optional[int] = None,
    expires_option: Optional[str] = "never",
    custom_expiry_date: Optional[datetime] = None,
    can_view: bool = True,
    can_download: bool = True,
    can_reshare: bool = False,
    max_downloads: Optional[int] = None,
) -> FileShare:
    """
    Create a new secure file share for a vault file.
    Generates a cryptographically strong 256-bit access token.
    Supports granular permissions (can_view, can_download, can_reshare) and expiration options.
    """
    vault_file = db.query(VaultFile).filter(VaultFile.id == file_id, VaultFile.user_id == owner_id).first()
    if not vault_file:
        raise ValueError("Vault file not found or access denied.")

    access_token = secrets.token_urlsafe(32)
    expiration_date = None

    if expires_option == "1_day":
        expiration_date = datetime.utcnow() + timedelta(days=1)
    elif expires_option == "7_days":
        expiration_date = datetime.utcnow() + timedelta(days=7)
    elif expires_option == "30_days":
        expiration_date = datetime.utcnow() + timedelta(days=30)
    elif expires_option == "custom" and custom_expiry_date:
        expiration_date = custom_expiry_date
    elif expires_in_days and expires_in_days > 0:
        expiration_date = datetime.utcnow() + timedelta(days=expires_in_days)

    share = FileShare(
        file_id=file_id,
        owner_id=owner_id,
        recipient_email=recipient_email.lower().strip() if recipient_email else None,
        permissions="read",
        can_view=can_view,
        can_download=can_download,
        can_reshare=can_reshare,
        access_token=access_token,
        encrypted_container_key=None,
        expiration_date=expiration_date,
        expires_at=expiration_date,
        max_downloads=max_downloads,
        downloads_count=0,
        is_revoked=False,
    )

    db.add(share)
    db.commit()
    db.refresh(share)
    return share


def list_my_shares(db: Session, owner_id: int) -> List[FileShare]:
    """Retrieve all outgoing shares created by the owner."""
    return db.query(FileShare).filter(FileShare.owner_id == owner_id).order_by(FileShare.created_at.desc()).all()


def list_shared_with_me(db: Session, recipient_email: str) -> List[FileShare]:
    """Retrieve all shares addressed to recipient's email address."""
    clean_email = recipient_email.lower().strip()
    return (
        db.query(FileShare)
        .filter(
            FileShare.recipient_email == clean_email,
            FileShare.is_revoked == False,
        )
        .order_by(FileShare.created_at.desc())
        .all()
    )


def get_share_by_token(db: Session, access_token: str) -> Tuple[FileShare, VaultFile]:
    """
    Validate access token and retrieve share and file metadata.
    Enforces revocation, strict server-side access expiration, and download count limits.
    """
    share = db.query(FileShare).filter(FileShare.access_token == access_token).first()
    if not share:
        raise ValueError("Invalid or non-existent share access token.")

    if share.is_revoked:
        raise ValueError("This secure file share link has been revoked by the owner.")

    exp_date = getattr(share, "expiration_date", None) or getattr(share, "expires_at", None)
    if exp_date and datetime.utcnow() > exp_date:
        raise ValueError("ACCESS EXPIRED — you no longer have permission to access this shared file.")

    if share.max_downloads and share.downloads_count >= share.max_downloads:
        raise ValueError("Maximum allowed download limit reached for this share link.")

    vault_file = db.query(VaultFile).filter(VaultFile.id == share.file_id).first()
    if not vault_file:
        raise ValueError("Associated vault file is missing.")

    # Honeypot Decoy Access Check
    if vault_file.is_decoy:
        try:
            from app.services import alert_service
            alert_service.create_security_alert(
                db=db,
                user_id=share.owner_id,
                file_id=vault_file.id,
                title="🚨 Shared Decoy / Honeypot File Triggered",
                message=f"High-priority honeypot alert: Shared decoy document '{vault_file.original_name}' was accessed via share link.",
                severity="CRITICAL",
                alert_type="HONEYPOT_TRIGGERED",
                action_url=f"/app/vault/files/{vault_file.id}",
            )
        except Exception:
            pass

    return share, vault_file


def decrypt_shared_file(db: Session, access_token: str, password: str) -> DecryptedResult:
    """Decrypt a shared file using the file encryption password and increment download counter."""
    share, vault_file = get_share_by_token(db, access_token)

    if hasattr(share, "can_download") and not share.can_download:
        raise PermissionError("Download permission is disabled for this shared file.")

    svault_bytes = read_encrypted_file(vault_file.storage_path)
    result = decrypt_file(svault_data=svault_bytes, file_encryption_password=password)

    # Increment download counter
    share.downloads_count += 1
    db.commit()

    return result


def revoke_file_share(db: Session, owner_id: int, share_id: int) -> bool:
    """Revoke a secure file share (prevents any further access or decryption)."""
    share = db.query(FileShare).filter(FileShare.id == share_id, FileShare.owner_id == owner_id).first()
    if not share:
        return False

    share.is_revoked = True
    db.commit()
    return True
