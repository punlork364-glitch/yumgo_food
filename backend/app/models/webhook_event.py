from sqlalchemy import Column, String, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
from .base import BaseModel

class WebhookEvent(BaseModel):
    __tablename__ = "webhook_events"

    event_type = Column(String(100), nullable=False)  # e.g., order.completed, payment.failed
    payload = Column(JSON, nullable=False)
    status = Column(String(50), nullable=False, default="pending")  # pending, processed, failed
    processed_at = Column(DateTime(timezone=True), nullable=True)
