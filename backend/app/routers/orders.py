from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.order import (
    OrderCreate, OrderUpdate, OrderResponse, OrderStatusUpdate,
    OrderSummaryResponse, OrderItemResponse
)
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.order_service import order_service
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.order import Order
from app.models.order_item import OrderItem

router = APIRouter()


def _serialize_order(order: Order) -> dict:
    """
    Manually serialize an Order ORM object to a dict, injecting
    `customer_name` and `menu_item_name` that are available via
    eager-loaded relationships but not on the model columns directly.
    """
    items_data = []
    for item in order.items:
        menu_item_name = None
        if item.menu_item is not None:
            menu_item_name = item.menu_item.name
        items_data.append({
            "id": item.id,
            "created_at": item.created_at,
            "updated_at": item.updated_at,
            "deleted_at": item.deleted_at,
            "menu_item_id": item.menu_item_id,
            "quantity": item.quantity,
            "unit_price_cents": item.unit_price_cents,
            "options": item.options,
            "menu_item_name": menu_item_name,
        })

    customer_name = None
    if order.customer is not None:
        customer_name = order.customer.name

    return {
        "id": order.id,
        "created_at": order.created_at,
        "updated_at": order.updated_at,
        "deleted_at": order.deleted_at,
        "customer_id": order.customer_id,
        "customer_name": customer_name,
        "order_number": order.order_number,
        "status": order.status,
        "order_type": order.order_type,
        "payment_status": order.payment_status,
        "subtotal_cents": order.subtotal_cents,
        "discount_cents": order.discount_cents,
        "tax_cents": order.tax_cents,
        "total_cents": order.total_cents,
        "shipping_address": order.shipping_address,
        "note": order.note,
        "items": items_data,
    }


@router.get("/orders/ping", tags=["Health"], operation_id="orders_ping")
async def ping():
    return {"message": "orders router is operational"}


@router.get(
    "/orders/summary",
    response_model=SuccessEnvelope[OrderSummaryResponse],
    tags=["Orders"],
    summary="Orders summary stats",
    description="Returns today's order count, today's revenue (cents), and current pending order count.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def get_orders_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    summary = await order_service.get_orders_summary(db)
    return SuccessEnvelope(
        message="Summary retrieved successfully.",
        data=summary
    )


@router.get(
    "/orders/",
    response_model=SuccessEnvelope[List[OrderResponse]],
    tags=["Orders"],
    summary="List orders",
    description="Retrieve a paginated list of restaurant orders with customer and item names. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_orders(
    skip: int = 0,
    limit: int = 200,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    orders = await order_service.get_orders(db, skip=skip, limit=limit)
    serialized = [OrderResponse.model_validate(_serialize_order(o)) for o in orders]
    return SuccessEnvelope(
        message="Orders retrieved successfully.",
        data=serialized
    )


@router.get(
    "/orders/{id}",
    response_model=SuccessEnvelope[OrderResponse],
    tags=["Orders"],
    summary="Get order by ID",
    description="Retrieve full details of an order, including items. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Order not found"}
    }
)
async def get_order(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = await order_service.get_order(db, id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return SuccessEnvelope(
        message="Order retrieved successfully.",
        data=OrderResponse.model_validate(_serialize_order(order))
    )


@router.post(
    "/orders/",
    response_model=SuccessEnvelope[OrderResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Orders"],
    summary="Create order",
    description="Create a new order with items. Will calculate totals, tax, and discount dynamically. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def create_order(
    payload: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        order = await order_service.create_order(db, payload, performed_by_user_id=current_user.id)
        return SuccessEnvelope(
            message="Order created successfully.",
            data=OrderResponse.model_validate(_serialize_order(order))
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put(
    "/orders/{id}",
    response_model=SuccessEnvelope[OrderResponse],
    tags=["Orders"],
    summary="Update order",
    description="Update general order attributes, item details, or pricing. Recalculates totals. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Order not found"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def update_order(
    id: UUID,
    payload: OrderUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = await order_service.update_order(db, id, payload, performed_by_user_id=current_user.id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return SuccessEnvelope(
        message="Order updated successfully.",
        data=OrderResponse.model_validate(_serialize_order(order))
    )


@router.patch(
    "/orders/{id}/status",
    response_model=SuccessEnvelope[OrderResponse],
    tags=["Orders"],
    summary="Update order status",
    description="Transition order through lifecycle (e.g. pending, confirmed, preparing, ready, served, completed). Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Order not found"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def update_order_status(
    id: UUID,
    payload: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = await order_service.update_order_status(db, id, payload.status, performed_by_user_id=current_user.id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return SuccessEnvelope(
        message=f"Order status updated to '{payload.status.value}' successfully.",
        data=OrderResponse.model_validate(_serialize_order(order))
    )


@router.delete(
    "/orders/{id}",
    response_model=SuccessEnvelope[OrderResponse],
    tags=["Orders"],
    summary="Delete order",
    description="Mark an order as deleted/cancelled. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Order not found"}
    }
)
async def delete_order(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = await order_service.delete_order(db, id, performed_by_user_id=current_user.id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return SuccessEnvelope(
        message="Order deleted successfully.",
        data=OrderResponse.model_validate({"id": order.id, "created_at": order.created_at,
            "updated_at": order.updated_at, "deleted_at": order.deleted_at,
            "customer_id": order.customer_id, "customer_name": None,
            "order_number": order.order_number, "status": order.status,
            "order_type": order.order_type, "payment_status": order.payment_status,
            "subtotal_cents": order.subtotal_cents, "discount_cents": order.discount_cents,
            "tax_cents": order.tax_cents, "total_cents": order.total_cents,
            "shipping_address": order.shipping_address, "note": order.note, "items": []})
    )
