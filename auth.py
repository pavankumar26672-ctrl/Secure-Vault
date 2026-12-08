import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator, model_validator


class UserRegister(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    password: str
    confirm_password: str

    @field_validator("username")
    def validate_username(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Username must be at least 3 characters long.")
        if len(v) > 30:
            raise ValueError("Username must not exceed 30 characters.")
        if not re.match(r"^[a-zA-Z0-9_]+$", v):
            raise ValueError(
                "Username may only contain letters, numbers, and underscores."
            )
        return v.lower()

    @field_validator("password")
    def validate_account_password_complexity(cls, v: str) -> str:
        """
        Validate ACCOUNT login password complexity.
        Note: These rules apply to account authentication passwords only —
        completely separate from any file-encryption passwords (Phase 5+).
        """
        if len(v) < 8:
            raise ValueError("Account password must be at least 8 characters long.")
        if not re.search(r"[A-Z]", v):
            raise ValueError(
                "Account password must contain at least one uppercase letter."
            )
        if not re.search(r"[a-z]", v):
            raise ValueError(
                "Account password must contain at least one lowercase letter."
            )
        if not re.search(r"[0-9]", v):
            raise ValueError("Account password must contain at least one number.")
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', v):
            raise ValueError(
                "Account password must contain at least one special character (!@#$%^&*...)."
            )
        return v

    @model_validator(mode="after")
    def check_passwords_match(self):
        if self.password != self.confirm_password:
            raise ValueError("Password and Confirm Password do not match.")
        return self


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserSecuritySettingsOut(BaseModel):
    mfa_enabled: bool
    zero_knowledge_mode: bool
    preferred_kdf: str

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: int
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    is_active: bool
    is_mfa_enabled: bool
    created_at: datetime
    security_settings: Optional[UserSecuritySettingsOut] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
