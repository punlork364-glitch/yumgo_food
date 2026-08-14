from sqlalchemy import Column, String, Text, Integer, Boolean, ARRAY, ForeignKey

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, backref
import uuid
from .base import BaseModel

class MenuItem(BaseModel):
    __tablename__ = "menu_items"

    name = Column(String(150), nullable=False)
    slug = Column(String(180), nullable=False, unique=True)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    price_cents = Column(Integer, nullable=False)
    calories = Column(Integer, nullable=True)
    dietary = Column(ARRAY(String), nullable=True)
    is_popular = Column(Boolean, default=False)
    prep_time_minutes = Column(Integer, nullable=True)
    category_id = Column(UUID(as_uuid=True), ForeignKey("categories.id"), nullable=False)


    # relationships
    category = relationship("Category", backref=backref("menu_items", cascade="all, delete-orphan"))
    options = relationship("MenuOption", back_populates="menu_item", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="menu_item", cascade="all, delete-orphan")
