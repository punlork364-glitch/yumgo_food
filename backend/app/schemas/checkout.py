from pydantic import BaseModel, Field
from uuid import UUID
from typing import Optional, List, Dict, Any
from app.schemas.order import OrderItemNestedCreate

class CheckoutInitiateRequest(BaseModel):
    customer_id: Optional[UUID] = None
    order_type: str = "dine_in"
    note: Optional[str] = None
    discount_cents: int = 0
    shipping_address: Optional[dict] = None
    items: List[OrderItemNestedCreate] = []
    payment_method_id: Optional[UUID] = None
    payment_option: Optional[str] = ""
    firstname: Optional[str] = "YumGo"
    lastname: Optional[str] = "Customer"
    email: Optional[str] = "customer@yumgo.com"
    phone: Optional[str] = "012345678"

class CheckoutResponse(BaseModel):
    order_id: UUID
    payment_id: UUID
    tran_id: str
    checkout_url: str
    form_payload: Dict[str, Any]
