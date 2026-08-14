from pydantic import BaseModel, Field, EmailStr, PositiveInt, ConfigDict
from uuid import UUID
from typing import Optional, List
from .base import BaseSchema

class CustomerCreate(BaseModel):
    user_id: Optional[UUID] = None
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[dict] = None
    loyalty_points: Optional[int] = 0

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[dict] = None
    loyalty_points: Optional[int] = None

class CustomerResponse(BaseSchema):
    user_id: Optional[UUID] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[dict] = None
    loyalty_points: int

    model_config = ConfigDict(from_attributes=True)
