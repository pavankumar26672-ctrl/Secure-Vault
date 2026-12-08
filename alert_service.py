from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from app.models.alert import SecurityAlert
from app.models.audit import AuditLog
from app.audit import audit_service


def create_security_alert(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    severity: str = "HIGH",
    alert_type: str = "SUSPICIOUS_ACTIVITY",
    action_url: Optional[str] = None,
    file_id: Optional[int] = None,
) -> SecurityAlert:
    """
    Generate an immutable SecurityAlert record for high-risk security events.
    """
    alert = SecurityAlert(
        user_id=user_id,
        file_id=file_id,
        title=title,
        message=message,
        severity=severity.upper(),
        alert_type=alert_type.upper(),
        status="UNREAD",
        action_url=action_url or (f"/app/vault/files/{file_id}/passport" if file_id else "/app/activity"),
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


def check_suspicious_activity_threshold(
    db: Session,
    user_id: int,
    action_type: str,
    timeframe_minutes: int = 10,
    max_attempts: int = 3,
    file_id: Optional[int] = None,
) -> Optional[SecurityAlert]:
    """
    Evaluate AuditLog event counts over a rolling window (default 3 failed attempts in 10 minutes).
    Reuses existing rate-limiting and audit event data. Automatically creates a SecurityAlert if threshold exceeded.
    """
    cutoff_time = datetime.utcnow() - timedelta(minutes=timeframe_minutes)

    query = db.query(AuditLog).filter(
        AuditLog.user_id == user_id,
        AuditLog.action == action_type,
        AuditLog.created_at >= cutoff_time,
    )

    if file_id is not None:
        query = query.filter(or_(AuditLog.file_id == file_id, AuditLog.resource_id == str(file_id)))

    failed_count = query.count()

    if failed_count >= max_attempts:
        # Check deduplication window (don't spam alerts if one created in last 15 min)
        recent_alert = (
            db.query(SecurityAlert)
            .filter(
                SecurityAlert.user_id == user_id,
                SecurityAlert.alert_type == f"THRESHOLD_{action_type}",
                SecurityAlert.created_at >= datetime.utcnow() - timedelta(minutes=15),
            )
            .first()
        )

        if not recent_alert:
            readable_action = action_type.replace("_", " ").title()
            title = f"Suspicious Activity Detected: {failed_count} Failed Attempts"
            message = (
                f"Detected {failed_count} repeated '{readable_action}' occurrences within the last {timeframe_minutes} minutes. "
                "Immediate review is recommended to protect your vault resources."
            )
            action_url = f"/app/vault/files/{file_id}/passport" if file_id else "/app/activity"

            return create_security_alert(
                db=db,
                user_id=user_id,
                title=title,
                message=message,
                severity="CRITICAL" if failed_count >= 5 else "HIGH",
                alert_type=f"THRESHOLD_{action_type}",
                action_url=action_url,
                file_id=file_id,
            )

    return None


def list_user_alerts(
    db: Session,
    user_id: int,
    status_filter: Optional[str] = None,
    severity_filter: Optional[str] = None,
    limit: int = 50,
) -> Dict[str, Any]:
    """
    Retrieve security alerts for a user with status counts.
    """
    query = db.query(SecurityAlert).filter(SecurityAlert.user_id == user_id)

    if status_filter and status_filter.upper() != "ALL":
        query = query.filter(SecurityAlert.status == status_filter.upper())

    if severity_filter and severity_filter.upper() != "ALL":
        query = query.filter(SecurityAlert.severity == severity_filter.upper())

    alerts = query.order_by(desc(SecurityAlert.created_at)).limit(limit).all()

    # Calculate status counts across all user alerts
    all_user_alerts = db.query(SecurityAlert).filter(SecurityAlert.user_id == user_id).all()
    unread_count = sum(1 for a in all_user_alerts if a.status == "UNREAD")
    acknowledged_count = sum(1 for a in all_user_alerts if a.status == "ACKNOWLEDGED")
    resolved_count = sum(1 for a in all_user_alerts if a.status == "RESOLVED")

    return {
        "alerts": alerts,
        "unread_count": unread_count,
        "acknowledged_count": acknowledged_count,
        "resolved_count": resolved_count,
        "total_count": len(all_user_alerts),
    }


def update_alert_status(db: Session, user_id: int, alert_id: int, new_status: str) -> Optional[SecurityAlert]:
    """
    Update security alert status (UNREAD, ACKNOWLEDGED, RESOLVED).
    REGRESSION SAFETY: Resolving/Acknowledging an alert updates the status string ONLY.
    Underlying AuditLog events are strictly preserved and NEVER deleted.
    """
    valid_statuses = ["UNREAD", "ACKNOWLEDGED", "RESOLVED", "READ", "DISMISSED"]
    formatted_status = new_status.upper().strip()

    if formatted_status not in valid_statuses:
        raise ValueError(f"Invalid alert status '{new_status}'. Allowed values: {valid_statuses}")

    alert = db.query(SecurityAlert).filter(SecurityAlert.id == alert_id, SecurityAlert.user_id == user_id).first()
    if not alert:
        return None

    alert.status = formatted_status
    db.commit()
    db.refresh(alert)

    # Log audit event for alert status update
    audit_service.log_security_event(
        db=db,
        action="SECURITY_ALERT_STATUS_UPDATED",
        user_id=user_id,
        resource_type="alert",
        resource_id=str(alert_id),
        details=f"Security alert #{alert_id} '{alert.title}' status updated to {formatted_status}.",
    )

    return alert
