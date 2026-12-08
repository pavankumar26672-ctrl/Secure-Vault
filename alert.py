from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class SecurityAlert(Base):
    __tablename__ = "security_alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    file_id = Column(Integer, ForeignKey("vault_files.id", ondelete="SET NULL"), nullable=True, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(20), default="INFO", nullable=False)  # "INFO", "WARNING", "HIGH", "CRITICAL"
    alert_type = Column(String(50), nullable=False, index=True)   # "AUTH_LOCKOUT", "SUSPICIOUS_DECRYPTION", "TAMPER_DETECTED", etc.
    status = Column(String(20), default="UNREAD", nullable=False, index=True)  # "UNREAD", "ACKNOWLEDGED", "RESOLVED", "READ", "DISMISSED"
    action_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User")
    file = relationship("VaultFile")

