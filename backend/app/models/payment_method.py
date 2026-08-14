from sqlalchemy import Column, String, Integer, Boolean, JSON, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
import uuid
from .base import BaseModel

class PaymentMethod(BaseModel):
    __tablename__ = "payment_methods"

    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=True)
    provider = Column(String(100), nullable=True)
    logo_bg = Column(String, nullable=True)
    icon_name = Column(String, nullable=True)
    description = Column(String, nullable=True)
    fee_percent = Column(Integer, nullable=True, default=0)
    supports_khr = Column(Boolean, default=False)
    supports_usd = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
