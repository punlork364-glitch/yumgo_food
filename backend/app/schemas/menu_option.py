from pydantic import BaseModel, Field, PositiveInt
from uuid import UUID
from typing import Optional, List
from .base import BaseSchema

class MenuOptionCreate(BaseModel):
    name: str = Field(..., max_length=100)
    price_cents: Optional[int] = 0
    menu_item_id: UUID

class MenuOptionUpdate(BaseModel):
    name: Optional[str]
    price_cents: Optional[int]
    menu_item_id: Optional[UUID]

class MenuOptionResponse(BaseSchema):
    name: str
    price_cents: int
    menu_item_id: UUID

    class Config:
        from_attributes = True
