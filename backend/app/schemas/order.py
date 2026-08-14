from pydantic import BaseModel, Field, PositiveInt, ConfigDict
from uuid import UUID
from typing import Optional, List
from .base import BaseSchema
from app.models.order import OrderStatus

class OrderItemNestedCreate(BaseModel):
    menu_item_id: UUID
    quantity: PositiveInt = 1
    options: Optional[dict] = None  # JSON options e.g. [{'name': 'Cheese', 'price_cents': 100}]

class OrderCreate(BaseModel):
    customer_id: Optional[UUID] = None
    order_type: str = "dine_in"  # walk_in, dine_in, takeaway, delivery
    note: Optional[str] = None
    discount_cents: int = 0
    shipping_address: Optional[dict] = None
    items: List[OrderItemNestedCreate] = []

class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None
    order_type: Optional[str] = None
    note: Optional[str] = None
    discount_cents: Optional[int] = None
    shipping_address: Optional[dict] = None

class OrderStatusUpdate(BaseModel):
    status: OrderStatus

class OrderItemResponse(BaseSchema):
    menu_item_id: UUID
    quantity: int
    unit_price_cents: int
    options: Optional[dict] = None
    # Populated via eager-load join
    menu_item_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseSchema):
    customer_id: Optional[UUID] = None
    customer_name: Optional[str] = None  # from Customer.name via eager-load
    order_number: str
    status: OrderStatus
    order_type: str
    payment_status: str
    subtotal_cents: int
    discount_cents: int
    tax_cents: int
    total_cents: int
    shipping_address: Optional[dict] = None
    note: Optional[str] = None
    items: List[OrderItemResponse] = []

    model_config = ConfigDict(from_attributes=True)

class OrderSummaryResponse(BaseModel):
    orders_today: int
    revenue_today_cents: int
    pending_count: int
