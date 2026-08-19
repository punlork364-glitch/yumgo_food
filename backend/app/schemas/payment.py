from pydantic import BaseModel, PositiveInt, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional
from .base import BaseSchema
from app.models.payment import PaymentStatus

class PaymentCreate(BaseModel):
    order_id: UUID
    payment_method_id: UUID
    amount_cents: PositiveInt
    currency: Optional[str] = "USD"

class PaymentUpdate(BaseModel):
    status: PaymentStatus

class PaymentResponse(BaseSchema):
    order_id: UUID
    payment_method_id: UUID
    tran_id: Optional[str] = None
    amount_cents: int
    currency: str
    status: PaymentStatus
    change_cents: Optional[int] = 0
    
    # Dynamic fields from relationships
    customer_name: Optional[str] = None
    payment_method_name: Optional[str] = None
    payment_method_category: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
