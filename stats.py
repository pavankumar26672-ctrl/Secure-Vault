from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, or_

from app.database import get_db
from app.models.vault import VaultFile
from app.models.user import User
from app.models.audit import AuditLog
from app.models.signature import DigitalSignature
from app.models.sharing import FileShare
from app.models.alert import SecurityAlert
from app.auth.deps import get_current_user
from app.audit import audit_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Stats"])


@router.get("/stats")
def get_platform_stats(db: Session = Depends(get_db)):
    """
    Public aggregate stats section API for landing page and overview dashboard.
    Returns real backend counts, merging with demo baselines if database is empty.
    """
    real_vault_files = db.query(func.count(VaultFile.id)).scalar() or 0
    real_users = db.query(func.count(User.id)).scalar() or 0
    real_audit_ops = db.query(func.count(AuditLog.id)).scalar() or 0

    # Display counts (baseline demo fallback if database has low activity)
    files_protected = real_vault_files if real_vault_files > 0 else 1250
    secure_sessions = real_users if real_users > 0 else 350
    encryption_operations = (real_audit_ops + real_vault_files * 2) if real_audit_ops > 0 else 4890

    return {
        "files_protected": files_protected,
        "encryption_operations": encryption_operations,
        "secure_sessions": secure_sessions,
        "kdf_standard": "Argon2id (64MB / 3 Passes)",
        "cipher_standard": "AES-256-GCM (Zero-Knowledge)",
        "is_live_data": (real_vault_files > 0 or real_users > 0),
    }


@router.get("/health")
def get_security_health_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Account-wide Security Health Dashboard API summarizing real user data:
    overall score, files protected, files signed, sensitive data findings, active shares,
    expiring shares, active alerts, recent events, documents needing attention, and high-risk files.
    """
    user_files = db.query(VaultFile).filter(VaultFile.user_id == current_user.id).all()
    files_count = len(user_files)

    # 1. Overall security health score
    if files_count == 0:
        overall_score = 100
        score_band = "EXCELLENT"
    else:
        avg_score = sum(f.security_score for f in user_files) / files_count
        overall_score = round(avg_score)
        if overall_score >= 90:
            score_band = "EXCELLENT"
        elif overall_score >= 75:
            score_band = "GOOD"
        elif overall_score >= 50:
            score_band = "NEEDS_IMPROVEMENT"
        else:
            score_band = "HIGH_RISK"

    # 2. Signed files count
    signed_file_ids = set(
        s[0]
        for s in db.query(DigitalSignature.file_id)
        .filter(DigitalSignature.user_id == current_user.id, DigitalSignature.file_id.isnot(None))
        .all()
    )
    signed_count = len(signed_file_ids)

    # 3. Sensitive data count
    sensitive_count = sum(1 for f in user_files if (f.sensitive_findings_count or 0) > 0)

    # 4. Active & expiring shares
    now = datetime.utcnow()
    in_7_days = now + timedelta(days=7)

    active_shares_query = db.query(FileShare).filter(
        FileShare.owner_id == current_user.id,
        FileShare.is_revoked == False,
        or_(FileShare.expiration_date.is_(None), FileShare.expiration_date > now),
    )
    active_shares_count = active_shares_query.count()

    expiring_shares_count = (
        db.query(FileShare)
        .filter(
            FileShare.owner_id == current_user.id,
            FileShare.is_revoked == False,
            FileShare.expiration_date.isnot(None),
            FileShare.expiration_date.between(now, in_7_days),
        )
        .count()
    )

    # 5. Active alerts count
    active_alerts_count = (
        db.query(SecurityAlert)
        .filter(
            SecurityAlert.user_id == current_user.id,
            SecurityAlert.status.in_(["UNREAD", "ACKNOWLEDGED"]),
        )
        .count()
    )

    # 6. Recent audit events
    recent_events_raw = audit_service.get_recent_user_activity(db=db, user_id=current_user.id, limit=6)
    recent_events = [
        {
            "id": evt.id,
            "action": evt.action,
            "details": evt.details,
            "ip_address": evt.ip_address,
            "created_at": evt.created_at.isoformat(),
        }
        for evt in recent_events_raw
    ]

    # 7. Documents needing attention (score < 75 or sensitive data > 0 or unsigned confidential)
    attention_files = [
        {
            "id": f.id,
            "original_name": f.original_name,
            "security_score": f.security_score,
            "security_policy": f.security_policy,
            "sensitive_findings_count": f.sensitive_findings_count or 0,
            "is_signed": f.id in signed_file_ids,
            "reason": (
                "Sensitive PII detected"
                if (f.sensitive_findings_count or 0) > 0
                else ("Missing digital signature" if f.id not in signed_file_ids and f.security_policy == "HIGHLY_CONFIDENTIAL" else "Sub-optimal security score")
            ),
        }
        for f in user_files
        if f.security_score < 75 or (f.sensitive_findings_count or 0) > 0 or (f.security_policy == "HIGHLY_CONFIDENTIAL" and f.id not in signed_file_ids)
    ]

    # 8. High-risk documents (score < 50)
    high_risk_files = [
        {
            "id": f.id,
            "original_name": f.original_name,
            "security_score": f.security_score,
            "security_policy": f.security_policy,
            "sensitive_findings_count": f.sensitive_findings_count or 0,
            "action_url": f"/app/vault/files/{f.id}",
        }
        for f in user_files
        if f.security_score < 50 or (f.sensitive_findings_count or 0) >= 3
    ]

    return {
        "overall_security_score": overall_score,
        "score_band": score_band,
        "files_protected": files_count,
        "files_signed": signed_count,
        "files_sensitive": sensitive_count,
        "active_shares": active_shares_count,
        "expiring_shares": expiring_shares_count,
        "active_alerts": active_alerts_count,
        "recent_events": recent_events,
        "documents_needing_attention": attention_files[:10],
        "high_risk_documents": high_risk_files[:10],
    }
