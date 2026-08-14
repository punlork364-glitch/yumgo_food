from sqlalchemy import Column, String, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
from .base import BaseModel

class AuditLog(BaseModel):
    __tablename__ = "audit_logs"

    action = Column(String(50), nullable=False)  # e.g., create, update, delete
    entity = Column(String(100), nullable=False)  # e.g., "order", "user"
    entity_id = Column(UUID(as_uuid=True), nullable=False)
    performed_by_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    timestamp = Column(DateTime(timezone=True), default=datetime.utcnow)
    changes = Column(JSON, nullable=True)  # JSON diff of changed fields

    # Relationship
    performed_by_user = relationship("User", back_populates="audit_logs")
