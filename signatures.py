from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class KeyPairGenerateOut(BaseModel):
    private_key_pem: str
    public_key_pem: str
    fingerprint: str
    message: str = "RSA-2048 keypair generated successfully. Store your private key securely."


class PublicKeyOut(BaseModel):
    id: int
    user_id: int
    key_name: str
    public_key_pem: str
    key_type: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SignRequest(BaseModel):
    file_id: Optional[int] = None
    private_key_pem: str
    text_content: Optional[str] = None  # If signing inline raw text instead of a vault file


class SignResponse(BaseModel):
    signature_hex: str
    algorithm: str = "RSA-PSS-SHA256"
    signed_at: datetime
    message: str = "Digital signature created successfully."


class VerifyRequest(BaseModel):
    public_key_pem: str
    signature_hex: str
    text_content: Optional[str] = None


class VerifyResponse(BaseModel):
    is_valid: bool
    algorithm: str = "RSA-PSS-SHA256"
    message: str
