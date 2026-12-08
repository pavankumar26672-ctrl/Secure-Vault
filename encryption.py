from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Response, status
from fastapi.responses import JSONResponse
import base64

from app.encryption.encryption_service import encrypt_file, MAX_FILE_BYTES

router = APIRouter(prefix="/encryption", tags=["Encryption"])


@router.post("/encrypt")
async def encrypt_file_endpoint(
    file: UploadFile = File(...),
    password: str = Form(...),
):
    """
    Upload a raw file and a file encryption password.
    Returns the self-contained `.svault` encrypted container file as a download stream.
    """
    if not password or len(password.strip()) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File encryption password is required.",
        )

    # Read uploaded file bytes
    plaintext = await file.read()
    if len(plaintext) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(plaintext) > MAX_FILE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed limit of 50 MB ({len(plaintext)} bytes).",
        )

    filename = file.filename or "file.bin"
    mime_type = file.content_type or "application/octet-stream"

    try:
        svault_bytes = encrypt_file(
            plaintext=plaintext,
            original_filename=filename,
            mime_type=mime_type,
            file_encryption_password=password,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Encryption error: {str(exc)}",
        )

    svault_filename = f"{filename}.svault"

    return Response(
        content=svault_bytes,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{svault_filename}"',
            "X-Original-Filename": filename,
            "X-Mime-Type": mime_type,
            "X-Svault-Size": str(len(svault_bytes)),
        },
    )
