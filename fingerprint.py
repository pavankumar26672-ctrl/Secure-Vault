from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class DocumentFingerprint(Base):
    __tablename__ = "document_fingerprints"

    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(Integer, ForeignKey("vault_files.id", ondelete="CASCADE"), nullable=False, index=True)
    hash_algorithm = Column(String(20), default="SHA-256", nullable=False)
    fingerprint_hash = Column(String(128), nullable=False, index=True)
    header_hmac = Column(String(128), nullable=True)
    verification_status = Column(String(20), default="VALID", nullable=False)  # "VALID", "INVALID", "TAMPERED"
    verified_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    file = relationship("VaultFile", back_populates="fingerprints")
