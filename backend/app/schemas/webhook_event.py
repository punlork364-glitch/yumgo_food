from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, Dict, Any
from .base import BaseSchema

class WebhookEventCreate(BaseModel):
    event_type: str
    payload: Dict[str, Any]

class WebhookEventResponse(BaseSchema):
    event_type: str
    payload: Dict[str, Any]
    status: str
    processed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
