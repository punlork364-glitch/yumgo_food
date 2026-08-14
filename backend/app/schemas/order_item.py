from pydantic import BaseModel, Field, PositiveInt
from uuid import UUID
from typing import Optional, Dict
from .base import BaseSchema

class OrderItemCreate(BaseModel):
    order_id: UUID
    menu_item_id: UUID
    quantity: PositiveInt = 1
    unit_price_cents: PositiveInt
    options: Optional[Dict] = None  # e.g., {'size': 'large'}

class OrderItemUpdate(BaseModel):
    quantity: Optional[PositiveInt]
    unit_price_cents: Optional[PositiveInt]
    options: Optional[Dict]

class OrderItemResponse(BaseSchema):
    order_id: UUID
    menu_item_id: UUID
    quantity: int
    unit_price_cents: int
    options: Optional[Dict] = None

    class Config:
        orm_mode = True
