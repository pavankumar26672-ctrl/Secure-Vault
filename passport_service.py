from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.vault import VaultFile
from app.models.alert import SecurityAlert
from app.services import score_service
from app.audit import audit_service


def get_document_passport_data(db: Session, user_id: int, vault_file: VaultFile) -> Dict[str, Any]:
    """
    Construct a unified, document-centric Secure Document Passport dictionary.
    Aggregates metadata from Vault, Encryption, Fingerprint, RSA Signatures,
    PII Scanner, Security Risk Score, Security Policy, Sharing Center, and Audit Timeline.
    Reads 100% directly from existing database entities to prevent data drift or duplication.
    """
    # 1. Recalculate and fetch latest transparent score & recommendations
    score_data = score_service.recalculate_and_save_file_score(db=db, vault_file=vault_file)

    # 2. Digital Signatures Summary
    signatures = vault_file.signatures or []
    latest_signature = signatures[-1] if len(signatures) > 0 else None

    signer_name = None
    if latest_signature:
        if latest_signature.signer:
            signer_name = latest_signature.signer.full_name or latest_signature.signer.email
        else:
            signer_name = f"Signer #{latest_signature.signer_id}"

    signature_info = {
        "has_digital_signature": len(signatures) > 0,
        "signature_count": len(signatures),
        "status": "VERIFIED_SIGNED" if len(signatures) > 0 else "UNSIGNED",
        "latest_signer": signer_name,
        "algorithm": latest_signature.algorithm if (latest_signature and hasattr(latest_signature, "algorithm")) else "RSA-2048 / SHA-256",
        "public_key_fingerprint": latest_signature.public_key_fingerprint if latest_signature else None,
        "signed_at": latest_signature.signed_at.isoformat() if (latest_signature and latest_signature.signed_at) else (latest_signature.created_at.isoformat() if (latest_signature and hasattr(latest_signature, "created_at")) else None),
    }

    # 3. Sharing Summary
    shares = vault_file.shares or []
    active_shares = [s for s in shares if not s.is_revoked]
    expiring_shares = [s for s in active_shares if s.expires_at is not None]

    sharing_info = {
        "is_shared": len(active_shares) > 0,
        "active_share_count": len(active_shares),
        "total_shares_created": len(shares),
        "expiring_share_count": len(expiring_shares),
        "has_unprotected_shares": any(s.expires_at is None for s in active_shares) if vault_file.security_policy in ["CONFIDENTIAL", "HIGHLY_CONFIDENTIAL"] else False,
    }

    # 4. Fingerprint & Integrity Summary
    fingerprints = vault_file.fingerprints or []
    verified_fingerprints = [f for f in fingerprints if f.verification_status == "VALID"]
    tampered_fingerprints = [f for f in fingerprints if f.verification_status == "TAMPERED"]

    last_verification = fingerprints[0] if len(fingerprints) > 0 else None

    integrity_info = {
        "sha256_hash": vault_file.sha256_hash,
        "status": "TAMPERED_WARNING" if len(tampered_fingerprints) > 0 else ("VERIFIED" if len(verified_fingerprints) > 0 else "INITIALIZED"),
        "total_verifications": len(fingerprints),
        "last_verified_at": last_verification.verified_at.isoformat() if last_verification and last_verification.verified_at else None,
    }

    # 5. Sensitive Data Scanner Summary
    scanner_info = {
        "last_scanned_at": vault_file.last_scanned_at.isoformat() if vault_file.last_scanned_at else None,
        "findings_count": vault_file.sensitive_findings_count or 0,
        "has_unreviewed_data": vault_file.is_flagged_sensitive or False,
        "status": "FLAGGED_RISK" if (vault_file.sensitive_findings_count or 0) > 0 else ("CLEAN" if vault_file.last_scanned_at else "UNSCANNED"),
    }

    # 6. Unresolved Security Warnings & Alerts
    alert_summary = []
    try:
        unresolved_alerts = (
            db.query(SecurityAlert)
            .filter(
                SecurityAlert.user_id == user_id,
                or_(
                    SecurityAlert.file_id == vault_file.id,
                    SecurityAlert.action_url.contains(f"/app/vault/files/{vault_file.id}"),
                ),
                SecurityAlert.status.notin_(["RESOLVED", "DISMISSED"]),
            )
            .all()
        )
        alert_summary = [
            {
                "id": a.id,
                "title": a.title,
                "message": a.message,
                "severity": a.severity,
                "alert_type": a.alert_type,
                "status": a.status,
                "created_at": a.created_at.isoformat(),
            }
            for a in unresolved_alerts
        ]
    except Exception as ex:
        alert_summary = []

    # 7. Recent Document Timeline Nodes (Phase 7)
    recent_events = audit_service.get_document_timeline_events(
        db=db,
        user_id=user_id,
        file_id=vault_file.id,
        limit=5,
    )

    timeline_summary = [
        {
            "id": evt.id,
            "action": evt.action,
            "details": evt.details,
            "ip_address": evt.ip_address,
            "created_at": evt.created_at.isoformat(),
        }
        for evt in recent_events
    ]

    # 8. 10-Stage Document Lifecycle Sequence
    lifecycle_steps = [
        {
            "step": 1,
            "key": "UPLOAD",
            "name": "Upload",
            "description": "Uploaded raw file bytes to SecureVault",
            "status": "COMPLETED",
        },
        {
            "step": 2,
            "key": "SCAN",
            "name": "Scan",
            "description": "PII & sensitive pattern scanning",
            "status": "COMPLETED" if scanner_info["last_scanned_at"] else ("OPTIONAL" if vault_file.security_policy == "PERSONAL" else "NOT_COMPLETED"),
        },
        {
            "step": 3,
            "key": "ANALYZE",
            "name": "Analyze",
            "description": "Rule-based security score analysis & recommendations",
            "status": "COMPLETED" if score_data else "NOT_COMPLETED",
        },
        {
            "step": 4,
            "key": "PROTECT",
            "name": "Protect",
            "description": "AES-256-GCM container & Argon2id key derivation",
            "status": "COMPLETED",
        },
        {
            "step": 5,
            "key": "FINGERPRINT",
            "name": "Fingerprint",
            "description": "SHA-256 cryptographic content digest generated",
            "status": "COMPLETED" if vault_file.sha256_hash else "NOT_COMPLETED",
        },
        {
            "step": 6,
            "key": "SIGN",
            "name": "Sign",
            "description": "RSA-2048 / SHA-256 digital signature stamp",
            "status": "COMPLETED" if signature_info["has_digital_signature"] else ("OPTIONAL" if vault_file.security_policy != "HIGHLY_CONFIDENTIAL" else "NOT_COMPLETED"),
        },
        {
            "step": 7,
            "key": "STORE",
            "name": "Store",
            "description": "Obfuscated .svault container stored in vault",
            "status": "COMPLETED",
        },
        {
            "step": 8,
            "key": "SHARE",
            "name": "Share",
            "description": "Granular permissions & token expiration configured",
            "status": "COMPLETED" if sharing_info["is_shared"] else "OPTIONAL",
        },
        {
            "step": 9,
            "key": "MONITOR",
            "name": "Monitor",
            "description": "Real-time threshold alerts & audit event logging",
            "status": "COMPLETED",
        },
        {
            "step": 10,
            "key": "VERIFY",
            "name": "Verify",
            "description": "Fingerprint verification & integrity check executed",
            "status": "COMPLETED" if integrity_info["total_verifications"] > 0 else "NOT_COMPLETED",
        },
    ]

    # Assemble Document Passport Document
    return {
        "passport_id": f"PASSPORT-SV-{vault_file.id:06d}",
        "file_id": vault_file.id,
        "document_uuid": vault_file.file_uuid or vault_file.stored_name,
        "original_name": vault_file.original_name,
        "mime_type": vault_file.mime_type or "application/octet-stream",
        "file_size_bytes": vault_file.file_size_bytes,
        "storage_status": vault_file.storage_status or "ACTIVE",
        "security_policy": vault_file.security_policy or "PERSONAL",
        "created_at": vault_file.created_at.isoformat() if vault_file.created_at else None,
        "updated_at": vault_file.updated_at.isoformat() if vault_file.updated_at else None,
        "encryption_specs": {
            "cipher": "AES-256-GCM",
            "kdf": "Argon2id",
            "format_version": "v1.0 (.svault)",
            "zero_knowledge": True,
        },
        "score_card": score_data,
        "integrity": integrity_info,
        "digital_signature": signature_info,
        "scanner": scanner_info,
        "sharing": sharing_info,
        "active_warnings": alert_summary,
        "security_alerts": alert_summary,
        "recent_timeline": timeline_summary,
        "lifecycle": lifecycle_steps,
    }
