from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.payment import PaymentCreate, PaymentUpdate, PaymentResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.payment_service import payment_service
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.payment import Payment

router = APIRouter()

@router.get("/payments/ping", tags=["Health"], operation_id="payments_ping")
async def ping():
    return {"message": "payments router is operational"}

def _serialize_payment(p: Payment) -> dict:
    customer_name = None
    if p.order and p.order.customer:
        customer_name = p.order.customer.name
        
    pm_name = None
    pm_category = None
    if p.payment_method:
        pm_name = p.payment_method.name
        pm_category = p.payment_method.category
        
    return {
        "id": p.id,
        "created_at": p.created_at,
        "updated_at": p.updated_at,
        "deleted_at": p.deleted_at,
        "order_id": p.order_id,
        "payment_method_id": p.payment_method_id,
        "tran_id": p.tran_id,
        "amount_cents": p.amount_cents,
        "currency": p.currency,
        "status": p.status,
        "change_cents": getattr(p, "change_cents", 0),
        "customer_name": customer_name,
        "payment_method_name": pm_name,
        "payment_method_category": pm_category
    }

@router.get(
    "/payments/",
    response_model=SuccessEnvelope[List[PaymentResponse]],
    tags=["Payments"],
    summary="List payments",
    description="Retrieve a paginated list of recorded payments. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_payments(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payments = await payment_service.get_payments(db, skip=skip, limit=limit)
    serialized = [PaymentResponse.model_validate(_serialize_payment(p)) for p in payments]
    return SuccessEnvelope(
        message="Payments retrieved successfully.",
        data=serialized
    )

@router.get(
    "/payments/{id}",
    response_model=SuccessEnvelope[PaymentResponse],
    tags=["Payments"],
    summary="Get payment by ID",
    description="Retrieve full details of a specific payment. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Payment not found"}
    }
)
async def get_payment(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payment = await payment_service.get_payment(db, id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return SuccessEnvelope(
        message="Payment retrieved successfully.",
        data=PaymentResponse.model_validate(_serialize_payment(payment))
    )

@router.post(
    "/payments/",
    response_model=SuccessEnvelope[PaymentResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Payments"],
    summary="Process payment",
    description="Process a single or split payment for an order. Automatically calculates change. Triggers receipt generation when fully paid. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def create_payment(
    payload: PaymentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        payment = await payment_service.create_payment(db, payload, performed_by_user_id=current_user.id)
        # Check if change_cents has been added, return custom message if there is change
        msg = "Payment processed successfully."
        if getattr(payment, "change_cents", 0) > 0:
            msg = f"Payment processed successfully. Change returned: ${payment.change_cents / 100:.2f}."
        return SuccessEnvelope(
            message=msg,
            data=payment
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put(
    "/payments/{id}",
    response_model=SuccessEnvelope[PaymentResponse],
    tags=["Payments"],
    summary="Update payment status",
    description="Update an existing payment record (e.g., status changes). Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Payment not found"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def update_payment(
    id: UUID,
    payload: PaymentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payment = await payment_service.update_payment(db, id, payload, performed_by_user_id=current_user.id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return SuccessEnvelope(
        message="Payment updated successfully.",
        data=payment
    )

@router.delete(
    "/payments/{id}",
    response_model=SuccessEnvelope[PaymentResponse],
    tags=["Payments"],
    summary="Delete payment",
    description="Remove a payment log. Re-evaluates order payment status. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Payment not found"}
    }
)
async def delete_payment(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payment = await payment_service.delete_payment(db, id, performed_by_user_id=current_user.id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return SuccessEnvelope(
        message="Payment deleted successfully.",
        data=payment
    )
