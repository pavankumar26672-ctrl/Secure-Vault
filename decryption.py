from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Response, status
from fastapi.responses import JSONResponse

from app.decryption.decryption_service import decrypt_file, inspect_svault_header, DecryptionError

router = APIRouter(prefix="/decryption", tags=["Decryption"])


@router.post("/inspect")
async def inspect_header_endpoint(file: UploadFile = File(...)):
    """
    Upload an `.svault` container to inspect its header metadata without decrypting or requiring a password.
    """
    svault_data = await file.read()
    if not svault_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    try:
        header = inspect_svault_header(svault_data)
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err),
        )

    return {
        "valid_svault": True,
        "format_version": header.version,
        "kdf_id": header.kdf_id,
        "kdf_algorithm": "Argon2id" if header.kdf_id == 1 else "Unknown",
        "original_filename": header.original_filename,
        "mime_type": header.mime_type,
        "total_file_size": len(svault_data),
        "salt_hex": header.salt.hex(),
        "nonce_hex": header.nonce.hex(),
        "kdf_params": {
            "time_cost": header.time_cost,
            "memory_cost_kb": header.memory_cost,
            "memory_cost_mb": round(header.memory_cost / 1024, 2),
            "parallelism": header.parallelism,
            "key_len_bytes": header.key_len,
        },
    }


@router.post("/decrypt")
async def decrypt_file_endpoint(
    file: UploadFile = File(...),
    password: str = Form(...),
):
    """
    Upload an `.svault` file container and password.
    Returns the recovered original file bytes as a download stream.
    """
    if not password or len(password.strip()) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File encryption password is required for decryption.",
        )

    svault_data = await file.read()
    if not svault_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    try:
        result = decrypt_file(svault_data=svault_data, file_encryption_password=password)
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid .svault file: {str(val_err)}",
        )
    except DecryptionError as dec_err:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(dec_err),
        )

    return Response(
        content=result.plaintext,
        media_type=result.mime_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{result.original_filename}"',
            "X-Original-Filename": result.original_filename,
            "X-Mime-Type": result.mime_type,
        },
    )
