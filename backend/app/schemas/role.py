from pydantic import BaseModel, Field
from uuid import UUID
from typing import Optional

class RoleCreate(BaseModel):
    name: str = Field(..., max_length=50)
    description: Optional[str] = None

class RoleUpdate(BaseModel):
    name: Optional[str]
    description: Optional[str]

class RoleResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    created_at: Optional[str]
    updated_at: Optional[str]

    class Config:
        from_attributes = True
