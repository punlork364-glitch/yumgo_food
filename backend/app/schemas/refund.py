from pydantic import BaseModel, PositiveInt, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional
from .base import BaseSchema
from app.models.refund import RefundStatus

class RefundCreate(BaseModel):
    payment_id: UUID
    amount_cents: PositiveInt
    reason: Optional[str] = None

class RefundResponse(BaseSchema):
    payment_id: UUID
    amount_cents: int
    reason: Optional[str]
    status: RefundStatus

    model_config = ConfigDict(from_attributes=True)
