from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional, Dict, Any
from .base import BaseSchema

class AuditLogResponse(BaseSchema):
    action: str
    entity: str
    entity_id: UUID
    performed_by_user_id: Optional[UUID] = None
    timestamp: datetime
    changes: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)
