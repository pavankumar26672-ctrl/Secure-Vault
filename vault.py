from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class VaultFileOut(BaseModel):
    id: int
    file_uuid: str
    original_name: str
    mime_type: Optional[str] = None
    file_size_bytes: int
    format_version: Optional[int] = 1
    storage_status: Optional[str] = "active"
    sha256_hash: Optional[str] = None
    security_policy: Optional[str] = "PERSONAL"
    security_score: Optional[int] = 100
    sensitive_findings_count: Optional[int] = 0
    is_flagged_sensitive: Optional[bool] = False
    last_scanned_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VaultFileDetailsOut(BaseModel):
    id: int
    file_uuid: str
    original_name: str
    mime_type: Optional[str] = None
    file_size_bytes: int
    format_version: int = 1
    storage_status: str = "active"
    is_encrypted_client_side: bool = False
    sha256_hash: Optional[str] = None
    security_policy: Optional[str] = "PERSONAL"
    security_score: Optional[int] = 100
    sensitive_findings_count: Optional[int] = 0
    is_flagged_sensitive: Optional[bool] = False
    last_scanned_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VaultFileListOut(BaseModel):
    total_files: int
    total_size_bytes: int
    files: List[VaultFileOut]


class VaultUploadResponse(BaseModel):
    id: int
    file_uuid: str
    original_name: str
    stored_name: str
    mime_type: Optional[str] = None
    file_size_bytes: int
    format_version: int = 1
    storage_status: str = "active"
    sha256_hash: Optional[str] = None
    security_policy: Optional[str] = "PERSONAL"
    security_score: Optional[int] = 100
    created_at: datetime
    message: str = "File encrypted and saved to vault successfully."

    model_config = ConfigDict(from_attributes=True)

