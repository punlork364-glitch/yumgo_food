from pydantic import BaseModel, Field
from uuid import UUID
from typing import Optional, List
from .base import BaseSchema

class CategoryCreate(BaseModel):
    name: str = Field(..., max_length=100)
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_popular: Optional[bool] = False
    order: Optional[int] = 0

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_popular: Optional[bool] = None
    order: Optional[int] = None

class CategoryResponse(BaseSchema):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_popular: bool
    order: int

    class Config:
        from_attributes = True
