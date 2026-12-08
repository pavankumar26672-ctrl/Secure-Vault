from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_mfa_enabled = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    security_settings = relationship("UserSecuritySettings", back_populates="user", uselist=False, cascade="all, delete-orphan")
    vault_files = relationship("VaultFile", back_populates="owner", cascade="all, delete-orphan")
    shares_given = relationship("FileShare", foreign_keys="FileShare.owner_id", back_populates="owner", cascade="all, delete-orphan")
    shares_received = relationship("FileShare", foreign_keys="FileShare.shared_with_user_id", back_populates="shared_with_user")
    audit_logs = relationship("AuditLog", back_populates="user")
    public_keys = relationship("PublicKey", back_populates="user", cascade="all, delete-orphan")
    signatures = relationship("DigitalSignature", back_populates="signer", cascade="all, delete-orphan")
