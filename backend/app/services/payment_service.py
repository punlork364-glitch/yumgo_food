from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.payment_repository import payment_repository
from app.repositories.order_repository import order_repository
from app.models.payment import Payment, PaymentStatus
from app.models.order import Order, OrderStatus
from app.schemas.payment import PaymentCreate, PaymentUpdate
from app.services.receipt_service import receipt_service
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from typing import Optional, List

class PaymentService:
    async def get_payment(self, db: AsyncSession, payment_id: UUID) -> Optional[Payment]:
        return await payment_repository.get(db, payment_id)

    async def get_payments(self, db: AsyncSession, skip: int = 0, limit: int = 100) -> List[Payment]:
        from sqlalchemy.orm import selectinload
        result = await db.execute(
            select(Payment)
            .options(
                selectinload(Payment.order).selectinload(Order.customer),
                selectinload(Payment.payment_method)
            )
            .order_by(Payment.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def create_payment(self, db: AsyncSession, payload: PaymentCreate, performed_by_user_id: Optional[UUID] = None) -> Payment:
        # Fetch order
        order = await order_repository.get_with_items(db, payload.order_id)
        if not order:
            raise ValueError(f"Order with ID {payload.order_id} not found")

        # Get existing completed payments
        existing_payments = await payment_repository.get_by_order_id(db, order.id)
        completed_sum = sum(p.amount_cents for p in existing_payments if p.status == PaymentStatus.COMPLETED)

        remaining_balance = order.total_cents - completed_sum
        if remaining_balance <= 0:
            raise ValueError("Order is already fully paid")

        # Calculate change
        change_cents = 0
        applied_amount = payload.amount_cents
        if payload.amount_cents > remaining_balance:
            change_cents = payload.amount_cents - remaining_balance
            # Optional: We can record only the amount needed or record the full amount.
            # Usually we record the full amount paid, but the balance resolves.
            # To keep ledger simple, let's record the actual applied amount (remaining_balance)
            # or record the full amount. Let's record the full amount to track cash transactions,
            # or cap it. Let's record the full amount.
        
        # Create payment
        obj_in = payload.model_dump()
        obj_in["status"] = PaymentStatus.COMPLETED  # Assume successful capture immediately for simplicity
        payment = await payment_repository.create(db, obj_in=obj_in)

        # Recalculate order payment status
        new_completed_sum = completed_sum + payload.amount_cents
        if new_completed_sum >= order.total_cents:
            order.payment_status = "paid"
            # Automatically generate receipt
            await receipt_service.generate_receipt(db, order, performed_by_user_id)
        else:
            order.payment_status = "partially_paid"

        db.add(order)
        await db.commit()

        # Attach change_cents to return dynamically
        payment.change_cents = change_cents

        await audit_log_service.log_action(
            db=db,
            action="create",
            entity="payment",
            entity_id=payment.id,
            performed_by_user_id=performed_by_user_id,
            changes={"amount_cents": payment.amount_cents, "order_id": str(order.id), "change_cents": change_cents}
        )
        return payment

    async def update_payment(self, db: AsyncSession, payment_id: UUID, payload: PaymentUpdate, performed_by_user_id: Optional[UUID] = None) -> Optional[Payment]:
        payment = await payment_repository.get(db, payment_id)
        if not payment:
            return None

        update_data = payload.model_dump(exclude_unset=True)
        old_status = payment.status
        updated = await payment_repository.update(db, db_obj=payment, obj_in=update_data)

        # If payment status changed, check order payment status
        if "status" in update_data and update_data["status"] != old_status:
            order = await order_repository.get_with_items(db, payment.order_id)
            if order:
                existing_payments = await payment_repository.get_by_order_id(db, order.id)
                completed_sum = sum(p.amount_cents for p in existing_payments if p.status == PaymentStatus.COMPLETED)
                if completed_sum >= order.total_cents:
                    order.payment_status = "paid"
                    await receipt_service.generate_receipt(db, order, performed_by_user_id)
                elif completed_sum > 0:
                    order.payment_status = "partially_paid"
                else:
                    order.payment_status = "pending"
                db.add(order)
                await db.commit()

        await audit_log_service.log_action(
            db=db,
            action="update",
            entity="payment",
            entity_id=payment_id,
            performed_by_user_id=performed_by_user_id,
            changes=update_data
        )
        return updated

    async def delete_payment(self, db: AsyncSession, payment_id: UUID, performed_by_user_id: Optional[UUID] = None) -> Optional[Payment]:
        payment = await payment_repository.get(db, payment_id)
        if not payment:
            return None
        await payment_repository.remove(db, id=payment_id)
        
        # Update order payment status
        order = await order_repository.get_with_items(db, payment.order_id)
        if order:
            existing_payments = await payment_repository.get_by_order_id(db, order.id)
            completed_sum = sum(p.amount_cents for p in existing_payments if p.status == PaymentStatus.COMPLETED)
            if completed_sum >= order.total_cents:
                order.payment_status = "paid"
            elif completed_sum > 0:
                order.payment_status = "partially_paid"
            else:
                order.payment_status = "pending"
            db.add(order)
            await db.commit()

        await audit_log_service.log_action(
            db=db,
            action="delete",
            entity="payment",
            entity_id=payment_id,
            performed_by_user_id=performed_by_user_id,
            changes={"id": str(payment_id)}
        )
        return payment

payment_service = PaymentService()
