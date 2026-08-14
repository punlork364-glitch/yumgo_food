from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from .base import BaseModel

class MenuOption(BaseModel):
    __tablename__ = "menu_options"

    name = Column(String(100), nullable=False)
    price_cents = Column(Integer, nullable=False, default=0)
    menu_item_id = Column(UUID(as_uuid=True), ForeignKey("menu_items.id"), nullable=False)

    # relationship back to parent menu item
    menu_item = relationship("MenuItem", back_populates="options")
