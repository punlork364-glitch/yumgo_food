# app/schemas/base.py
"""Base Pydantic models for shared fields and config."""
from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime

class BaseSchema(BaseModel):
    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None
    deleted_at: datetime | None = None
    model_config = ConfigDict(from_attributes=True)

from typing import Generic, TypeVar, List, Optional, Any
T = TypeVar("T")

class SuccessEnvelope(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Operation completed successfully."
    data: T

class ErrorEnvelope(BaseModel):
    success: bool = False
    message: str = "Validation failed."
    errors: Optional[List[Any]] = None
