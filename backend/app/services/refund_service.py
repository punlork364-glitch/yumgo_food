from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.refund_repository import refund_repository
from app.repositories.payment_repository import payment_repository
from app.repositories.order_repository import order_repository
from app.models.refund import Refund, RefundStatus
from app.models.payment import Payment, PaymentStatus
from app.models.order import Order
from app.schemas.refund import RefundCreate
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from typing import Optional, List

class RefundService:
    async def get_refund(self, db: AsyncSession, refund_id: UUID) -> Optional[Refund]:
        return await refund_repository.get(db, refund_id)

    async def get_refunds(self, db: AsyncSession, skip: int = 0, limit: int = 100) -> List[Refund]:
        return await refund_repository.get_multi(db, skip=skip, limit=limit)

    async def create_refund(self, db: AsyncSession, payload: RefundCreate, performed_by_user_id: Optional[UUID] = None) -> Refund:
        # Fetch payment
        payment = await payment_repository.get(db, payload.payment_id)
        if not payment:
            raise ValueError(f"Payment with ID {payload.payment_id} not found")

        if payment.status != PaymentStatus.COMPLETED:
            raise ValueError("Can only refund completed payments")

        # Get existing refunds for this payment
        existing_refunds = await refund_repository.get_by_payment_id(db, payment.id)
        refunded_sum = sum(r.amount_cents for r in existing_refunds if r.status == RefundStatus.COMPLETED)

        if refunded_sum + payload.amount_cents > payment.amount_cents:
            raise ValueError("Refund amount exceeds the payment amount")

        # Create refund
        obj_in = payload.model_dump()
        obj_in["status"] = RefundStatus.COMPLETED
        refund = await refund_repository.create(db, obj_in=obj_in)

        # Update payment status
        new_refunded_sum = refunded_sum + payload.amount_cents
        if new_refunded_sum >= payment.amount_cents:
            payment.status = PaymentStatus.REFUNDED
        db.add(payment)

        # Update order payment status
        order = await order_repository.get_with_items(db, payment.order_id)
        if order:
            # Net paid amount = sum(completed payments) - sum(completed refunds)
            all_payments = await payment_repository.get_by_order_id(db, order.id)
            total_paid = 0
            total_refunded = 0
            for p in all_payments:
                if p.status in [PaymentStatus.COMPLETED, PaymentStatus.REFUNDED]:
                    total_paid += p.amount_cents
                    # Fetch refunds for this payment
                    r_list = await refund_repository.get_by_payment_id(db, p.id)
                    total_refunded += sum(r.amount_cents for r in r_list if r.status == RefundStatus.COMPLETED)

            net_paid = total_paid - total_refunded
            if net_paid <= 0:
                order.payment_status = "refunded"
            elif net_paid >= order.total_cents:
                order.payment_status = "paid"
            else:
                order.payment_status = "partially_paid"
            db.add(order)

        await db.commit()

        await audit_log_service.log_action(
            db=db,
            action="create",
            entity="refund",
            entity_id=refund.id,
            performed_by_user_id=performed_by_user_id,
            changes={"amount_cents": refund.amount_cents, "payment_id": str(payment.id)}
        )
        return refund

refund_service = RefundService()
