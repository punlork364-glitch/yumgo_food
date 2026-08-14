from sqlalchemy import Column, String, Enum as SqlEnum, ForeignKey, DateTime, Integer, Numeric, JSON
import enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from .base import BaseModel
from .customer import Customer

class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    READY = "ready"
    SERVED = "served"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class Order(BaseModel):
    __tablename__ = "orders"

    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id"), nullable=True)
    order_number = Column(String(100), unique=True, nullable=False)
    status = Column(SqlEnum(OrderStatus), nullable=False, default=OrderStatus.PENDING)
    order_type = Column(String(50), nullable=False, default="dine_in")  # walk_in, dine_in, takeaway, delivery
    payment_status = Column(String(50), nullable=False, default="pending")  # pending, partially_paid, paid, refunded
    subtotal_cents = Column(Integer, nullable=False, default=0)
    discount_cents = Column(Integer, nullable=False, default=0)
    tax_cents = Column(Integer, nullable=False, default=0)
    total_cents = Column(Integer, nullable=False, default=0)
    shipping_address = Column(JSON, nullable=True)
    note = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    customer = relationship("Customer", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="order", cascade="all, delete-orphan")
    receipt = relationship("Receipt", back_populates="order", uselist=False)
