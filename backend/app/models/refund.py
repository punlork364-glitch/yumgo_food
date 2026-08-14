from sqlalchemy import Column, String, Integer, Enum as SqlEnum, ForeignKey, DateTime, Boolean
from enum import Enum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from .base import BaseModel

class RefundStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    REJECTED = "rejected"

class Refund(BaseModel):
    __tablename__ = "refunds"

    payment_id = Column(UUID(as_uuid=True), ForeignKey("payments.id"), nullable=False)
    amount_cents = Column(Integer, nullable=False)
    reason = Column(String, nullable=True)
    status = Column(SqlEnum(RefundStatus), nullable=False, default=RefundStatus.PENDING)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    payment = relationship("Payment", back_populates="refunds")
