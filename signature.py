from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class DigitalSignature(Base):
    __tablename__ = "digital_signatures"

    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(Integer, ForeignKey("vault_files.id"), nullable=True)
    signer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    signature_hash = Column(String, nullable=False)
    algorithm = Column(String, default="RSA-PSS-SHA256")
    public_key_fingerprint = Column(String, nullable=True)
    signed_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    file = relationship("VaultFile", back_populates="signatures")
    signer = relationship("User", back_populates="signatures")
