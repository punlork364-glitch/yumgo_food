from fastapi import APIRouter, Depends, HTTPException, status, Form, Request
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from typing import Optional, Dict, Any

from app.database import get_db
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.schemas.checkout import CheckoutInitiateRequest, CheckoutResponse
from app.services.order_service import order_service
from app.services.payway_service import payway_service
from app.services.receipt_service import receipt_service
from app.repositories.order_repository import order_repository
from app.repositories.payment_repository import payment_repository
from app.models.payment import Payment, PaymentStatus
from app.models.order import Order, OrderStatus
from app.schemas.order import OrderCreate

router = APIRouter()

@router.post(
    "/checkout/initiate",
    response_model=SuccessEnvelope[CheckoutResponse],
    tags=["Checkout"],
    summary="Initiate online payment",
    description="Creates a pending order and corresponding payment, generating signed form payload for ABA PayWay."
)
async def initiate_checkout(
    payload: CheckoutInitiateRequest,
    db: AsyncSession = Depends(get_db)
):
    # Ensure at least one payment method exists in the DB to avoid Foreign Key constraint failures
    from app.models.payment_method import PaymentMethod
    from sqlalchemy import select
    
    result = await db.execute(select(PaymentMethod))
    pm = result.scalars().first()
    if not pm:
        pm = PaymentMethod(
            name="ABA PayWay",
            category="cambodia",
            provider="ABA Bank",
            is_active=True,
            supports_usd=True
        )
        db.add(pm)
        await db.commit()
        await db.refresh(pm)

    # 1. Create order in PENDING status
    order_create_data = OrderCreate(
        customer_id=payload.customer_id,
        order_type=payload.order_type,
        note=payload.note,
        discount_cents=payload.discount_cents,
        shipping_address=payload.shipping_address,
        items=payload.items
    )
    order = await order_service.create_order(db, order_create_data)
    
    # 2. Create pending payment record using the resolved payment method
    payment = Payment(
        order_id=order.id,
        payment_method_id=pm.id,
        amount_cents=order.total_cents,
        currency="USD",
        status=PaymentStatus.PENDING
    )
    db.add(payment)
    await db.commit()
    await db.refresh(payment)
    
    # 3. Prepare PayWay checkout payload
    checkout_payload = payway_service.prepare_checkout_payload(
        payment=payment,
        order=order,
        firstname=payload.firstname or "YumGo",
        lastname=payload.lastname or "Customer",
        email=payload.email or "customer@yumgo.com",
        phone=payload.phone or "012345678",
        payment_option=payload.payment_option
    )
    
    response_data = CheckoutResponse(
        order_id=order.id,
        payment_id=payment.id,
        checkout_url=checkout_payload["action_url"],
        form_payload=checkout_payload
    )
    
    return SuccessEnvelope(
        message="Checkout initiated successfully.",
        data=response_data
    )

@router.post(
    "/checkout/payway-callback",
    tags=["Checkout"],
    summary="ABA PayWay Webhook Callback",
    description="Server-to-server callback endpoint to verify and process successful/failed transactions from PayWay."
)
async def payway_callback(
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    # PayWay typically posts application/x-www-form-urlencoded data
    form_data = await request.form()
    
    tran_id = form_data.get("tran_id")
    status_code = form_data.get("status")
    
    if not tran_id:
        # Fallback to JSON if any
        try:
            json_data = await request.json()
            tran_id = json_data.get("tran_id")
            status_code = json_data.get("status")
        except Exception:
            pass

    if not tran_id:
        raise HTTPException(status_code=400, detail="Missing tran_id")
        
    try:
        payment_uuid = payway_service.tran_id_to_uuid(tran_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid transaction ID format")
        
    # Verify transaction status directly with PayWay API to prevent webhook spoofing
    # Pass the short tran_id which is what PayWay knows
    payway_status = await payway_service.check_transaction_status(tran_id)
    
    # Check if PayWay API transaction query succeeded and payment status is 0 (paid) or "00"
    is_success = (
        payway_status.get("status") == 0 or 
        payway_status.get("status") == "0" or 
        payway_status.get("status") == "00"
    )
    
    payment = await payment_repository.get(db, payment_uuid)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment transaction not found")
        
    order = await order_repository.get_with_items(db, payment.order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Associated order not found")
        
    if is_success:
        payment.status = PaymentStatus.COMPLETED
        order.payment_status = "paid"
        order.status = OrderStatus.CONFIRMED
        
        # Auto-generate receipt
        await receipt_service.generate_receipt(db, order)
    else:
        payment.status = PaymentStatus.FAILED
        # Keep order payment status pending to allow retry
        
    db.add(payment)
    db.add(order)
    await db.commit()
    
    return {"message": "Callback processed successfully"}

@router.get(
    "/checkout/status/{order_id}",
    response_model=SuccessEnvelope[Dict[str, Any]],
    tags=["Checkout"],
    summary="Get checkout payment status",
    description="Check the payment status of an order for frontend polling."
)
async def get_checkout_status(
    order_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    order = await order_repository.get_with_items(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    return SuccessEnvelope(
        message="Checkout status retrieved.",
        data={
            "order_id": order.id,
            "status": order.status,
            "payment_status": order.payment_status
        }
    )
