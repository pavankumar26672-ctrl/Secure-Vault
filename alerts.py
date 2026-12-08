from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.auth.deps import get_current_user
from app.services import alert_service

router = APIRouter(prefix="/alerts", tags=["Security Alerts"])


class AlertStatusUpdate(BaseModel):
    status: str  # "UNREAD", "ACKNOWLEDGED", "RESOLVED"


@router.get("")
def list_security_alerts_endpoint(
    status: Optional[str] = Query(None, description="Filter by status (UNREAD, ACKNOWLEDGED, RESOLVED, ALL)"),
    severity: Optional[str] = Query(None, description="Filter by severity (CRITICAL, HIGH, MEDIUM, WARNING, INFO, ALL)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Retrieve security alerts for the current user with status & severity filtering.
    Includes counters for unread, acknowledged, and resolved alerts.
    """
    data = alert_service.list_user_alerts(
        db=db,
        user_id=current_user.id,
        status_filter=status,
        severity_filter=severity,
    )

    return {
        "unread_count": data["unread_count"],
        "acknowledged_count": data["acknowledged_count"],
        "resolved_count": data["resolved_count"],
        "total_count": data["total_count"],
        "alerts": [
            {
                "id": a.id,
                "file_id": a.file_id,
                "title": a.title,
                "message": a.message,
                "severity": a.severity,
                "alert_type": a.alert_type,
                "status": a.status,
                "action_url": a.action_url,
                "created_at": a.created_at.isoformat(),
            }
            for a in data["alerts"]
        ],
    }


@router.patch("/{alert_id}/status")
def update_alert_status_endpoint(
    alert_id: int,
    payload: AlertStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update the status of a security alert (e.g. mark as ACKNOWLEDGED or RESOLVED).
    REGRESSION SAFETY: Resolving an alert updates the status string ONLY — underlying audit logs are preserved.
    """
    try:
        updated_alert = alert_service.update_alert_status(
            db=db,
            user_id=current_user.id,
            alert_id=alert_id,
            new_status=payload.status,
        )
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err),
        )

    if not updated_alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Security alert not found or access denied.",
        )

    return {
        "id": updated_alert.id,
        "status": updated_alert.status,
        "title": updated_alert.title,
        "updated_at": updated_alert.created_at.isoformat(),
    }
