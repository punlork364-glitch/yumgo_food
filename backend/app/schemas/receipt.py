from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from .base import BaseSchema

class ReceiptResponse(BaseSchema):
    order_id: UUID
    pdf_url: str
    issued_at: datetime

    model_config = ConfigDict(from_attributes=True)
