import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Response, status

from app.utils.security_validation import validate_upload_file
from app.storage import temp_storage_service
from app.encryption.encryption_service import encrypt_file
from app.decryption.decryption_service import decrypt_file, inspect_svault_header, DecryptionError

router = APIRouter(prefix="/quick-process", tags=["Quick Process Mode"])


@router.post("/inspect")
async def quick_inspect_endpoint(file: UploadFile = File(...)):
    """
    Unauthenticated Quick Process: Inspect `.svault` header metadata without requiring login or password.
    """
    file_bytes, clean_filename, mime_type = await validate_upload_file(file)

    try:
        header = inspect_svault_header(file_bytes)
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
        "total_file_size": len(file_bytes),
        "salt_hex": header.salt.hex(),
        "nonce_hex": header.nonce.hex(),
        "kdf_params": {
            "time_cost": header.time_cost,
            "memory_cost_mb": round(header.memory_cost / 1024, 2),
            "parallelism": header.parallelism,
            "key_len_bytes": header.key_len,
        },
    }


@router.post("/encrypt")
async def quick_encrypt_endpoint(
    file: UploadFile = File(...),
    password: str = Form(...),
):
    """
    Unauthenticated Quick Process: Encrypt a file into `.svault` container format.
    Saves raw upload to isolated temporary storage and auto-deletes temp file on completion/failure.
    """
    if not password or len(password.strip()) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File encryption password is required.",
        )

    file_bytes, clean_filename, mime_type = await validate_upload_file(file)

    # 1. Save upload to isolated temporary storage
    temp_uuid = str(uuid.uuid4())
    temp_path = None

    try:
        temp_path = temp_storage_service.save_temp_file(file_uuid=temp_uuid, data=file_bytes, suffix=".raw")

        # 2. Encrypt plaintext
        svault_bytes = encrypt_file(
            plaintext=file_bytes,
            original_filename=clean_filename,
            mime_type=mime_type,
            file_encryption_password=password,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR if not isinstance(exc, HTTPException) else exc.status_code,
            detail=f"Quick encryption error: {str(exc)}",
        )
    finally:
        # 3. VERIFIABLE AUTO-CLEANUP: Always delete raw temp file from disk immediately
        if temp_path:
            temp_storage_service.delete_temp_file(temp_path)

    svault_filename = f"{clean_filename}.svault"

    return Response(
        content=svault_bytes,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{svault_filename}"',
            "X-Original-Filename": clean_filename,
            "X-Mime-Type": mime_type,
            "X-Svault-Size": str(len(svault_bytes)),
            "X-Temp-File-Deleted": "true",
        },
    )


@router.post("/decrypt")
async def quick_decrypt_endpoint(
    file: UploadFile = File(...),
    password: str = Form(...),
):
    """
    Unauthenticated Quick Process: Decrypt an `.svault` container and recover the original file.
    Saves `.svault` to isolated temporary storage and auto-deletes temp file on completion/failure.
    """
    if not password or len(password.strip()) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File encryption password is required.",
        )

    svault_data, clean_filename, _ = await validate_upload_file(file)

    temp_uuid = str(uuid.uuid4())
    temp_path = None

    try:
        temp_path = temp_storage_service.save_temp_file(file_uuid=temp_uuid, data=svault_data, suffix=".svault")

        result = decrypt_file(svault_data=svault_data, file_encryption_password=password)
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid .svault container: {str(val_err)}",
        )
    except DecryptionError as dec_err:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(dec_err),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR if not isinstance(exc, HTTPException) else exc.status_code,
            detail=f"Quick decryption error: {str(exc)}",
        )
    finally:
        # VERIFIABLE AUTO-CLEANUP: Always delete temp container from disk immediately
        if temp_path:
            temp_storage_service.delete_temp_file(temp_path)

    return Response(
        content=result.plaintext,
        media_type=result.mime_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{result.original_filename}"',
            "X-Original-Filename": result.original_filename,
            "X-Mime-Type": result.mime_type,
            "X-Temp-File-Deleted": "true",
        },
    )
