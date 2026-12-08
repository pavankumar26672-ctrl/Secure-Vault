from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, EmailStr
from app.schemas.vault import VaultFileOut


class FileShareCreate(BaseModel):
    file_id: int
    recipient_username_or_email: Optional[str] = None
    permissions: str = "read"
    can_view: bool = True
    can_download: bool = True
    can_reshare: bool = False
    expires_option: Optional[str] = "never"  # "never", "1_day", "7_days", "30_days", "custom"
    custom_expiry_date: Optional[datetime] = None
    expires_in_hours: Optional[int] = None  # Optional expiration in hours (backwards compatibility)


class FileShareOut(BaseModel):
    id: int
    file_id: int
    owner_id: int
    shared_with_user_id: Optional[int] = None
    recipient_username: Optional[str] = None
    recipient_email: Optional[str] = None
    permissions: str = "read"
    can_view: bool = True
    can_download: bool = True
    can_reshare: bool = False
    access_token: Optional[str] = None
    expiration_date: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    downloads_count: int = 0
    is_revoked: bool = False
    created_at: datetime
    file: Optional[VaultFileOut] = None

    model_config = ConfigDict(from_attributes=True)


class SharedWithMeFileOut(BaseModel):
    share_id: int
    file_id: int
    original_name: str
    mime_type: Optional[str] = None
    file_size_bytes: int
    owner_username: str
    owner_email: str
    permissions: str = "read"
    can_view: bool = True
    can_download: bool = True
    can_reshare: bool = False
    access_token: Optional[str] = None
    expires_at: Optional[datetime] = None
    shared_at: datetime

    model_config = ConfigDict(from_attributes=True)

