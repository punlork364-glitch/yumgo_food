from pydantic import BaseModel, Field, PositiveInt
from uuid import UUID
from typing import Optional, List
from .base import BaseSchema

class MenuItemCreate(BaseModel):
    name: str = Field(..., max_length=150)
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    price_cents: PositiveInt
    calories: Optional[int] = None
    dietary: Optional[List[str]] = None
    is_popular: Optional[bool] = False
    prep_time_minutes: Optional[int] = None
    category_id: UUID
    # Options are created separately; optional list of option IDs or embedded creation
    options: Optional[List[dict]] = None  # raw dicts for creation, validated in service

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    price_cents: Optional[int] = Field(None, ge=0)
    calories: Optional[int] = None
    dietary: Optional[List[str]] = None
    is_popular: Optional[bool] = None
    prep_time_minutes: Optional[int] = None
    category_id: Optional[UUID] = None
    # options cannot be updated via patch; use dedicated endpoint

class MenuOptionResponse(BaseSchema):
    name: str
    price_cents: int
    menu_item_id: UUID

class MenuItemResponse(BaseSchema):
    name: str
    slug: Optional[str]
    description: Optional[str]
    image_url: Optional[str]
    price_cents: int
    calories: Optional[int]
    dietary: Optional[List[str]]
    is_popular: bool
    prep_time_minutes: Optional[int]
    category_id: UUID
    options: List[MenuOptionResponse] = []

    class Config:
        from_attributes = True
