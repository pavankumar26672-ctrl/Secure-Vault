from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Response, status, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.auth.deps import get_current_user
from app.scanner import scanner_service
from app.vault import vault_service
from app.services import score_service
import datetime

router = APIRouter(prefix="/scanner", tags=["Sensitive Data Scanner"])


@router.post("/scan")
async def scan_file_endpoint(file: UploadFile = File(...)):
    """
    Scan uploaded file bytes for sensitive patterns (emails, phone numbers, ID numbers, cards, API keys, secrets).
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File upload is required for scanning.",
        )

    file_bytes = await file.read()
    filename = file.filename or "uploaded_file.txt"

    result = scanner_service.scan_file_for_sensitive_data(filename, file_bytes)
    return result


@router.post("/redact")
async def redact_file_endpoint(
    file: UploadFile = File(...),
    categories: str = Form(...),  # Comma-separated list of categories e.g. "email,api_key"
):
    """
    Perform explicit redaction on selected sensitive categories after user confirmation.
    Returns redacted file bytes for download or immediate container encryption.
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File upload is required for redaction.",
        )

    cat_list = [c.strip().lower() for c in categories.split(",") if c.strip()]
    if not cat_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one sensitive category must be selected for redaction.",
        )

    file_bytes = await file.read()
    filename = file.filename or "uploaded_file.txt"

    redacted_bytes, redactions_count = scanner_service.redact_sensitive_data_bytes(
        filename=filename,
        file_bytes=file_bytes,
        redact_categories=cat_list,
    )

    base_name = filename.rsplit(".", 1)[0] if "." in filename else filename
    ext = filename.rsplit(".", 1)[1] if "." in filename else "txt"
    redacted_filename = f"{base_name}_redacted.{ext}"

    return Response(
        content=redacted_bytes,
        media_type=file.content_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{redacted_filename}"',
            "X-Original-Filename": redacted_filename,
            "X-Redactions-Count": str(redactions_count),
        },
    )


@router.post("/vault/{file_id}/scan")
def scan_vault_file_endpoint(
    file_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Scan stored vault file for sensitive data and recalculate its Security Risk Score.
    """
    vault_file = vault_service.get_vault_file_by_id(db=db, user_id=current_user.id, file_id=file_id)
    if not vault_file:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found in your vault.",
        )

    # Note: Scanning container metadata & filename
    scan_res = scanner_service.scan_file_for_sensitive_data(
        filename=vault_file.original_name,
        file_bytes=vault_file.original_name.encode("utf-8"),
    )

    total_findings = scan_res.get("total_findings", 0)
    vault_file.last_scanned_at = datetime.datetime.utcnow()
    vault_file.sensitive_findings_count = total_findings
    vault_file.is_flagged_sensitive = total_findings > 0

    score_data = score_service.recalculate_and_save_file_score(db=db, vault_file=vault_file)

    return {
        "file_id": file_id,
        "scan_result": scan_res,
        "score_data": score_data,
    }

