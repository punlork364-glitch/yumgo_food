from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from .base import BaseModel

class Receipt(BaseModel):
    __tablename__ = "receipts"

    order_id = Column(UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, unique=True)
    pdf_url = Column(String, nullable=False)
    issued_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    # Relationship back to order
    order = relationship("Order", back_populates="receipt")
