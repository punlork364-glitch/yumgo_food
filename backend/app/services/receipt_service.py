from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.receipt_repository import receipt_repository
from app.models.receipt import Receipt
from app.models.order import Order
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from datetime import datetime
from typing import Optional

class ReceiptService:
    async def get_receipt(self, db: AsyncSession, receipt_id: UUID) -> Optional[Receipt]:
        return await receipt_repository.get(db, receipt_id)

    async def get_receipts(self, db: AsyncSession, skip: int = 0, limit: int = 100):
        return await receipt_repository.get_multi(db, skip=skip, limit=limit)

    async def get_receipt_by_order_id(self, db: AsyncSession, order_id: UUID) -> Optional[Receipt]:
        return await receipt_repository.get_by_order_id(db, order_id)

    async def generate_receipt(self, db: AsyncSession, order: Order, performed_by_user_id: Optional[UUID] = None) -> Receipt:
        # Check if receipt already exists
        existing = await self.get_receipt_by_order_id(db, order.id)
        if existing:
            return existing

        pdf_url = f"/receipts/REC-{order.order_number}.pdf"
        obj_in = {
            "order_id": order.id,
            "pdf_url": pdf_url,
            "issued_at": datetime.utcnow()
        }
        receipt = await receipt_repository.create(db, obj_in=obj_in)

        await audit_log_service.log_action(
            db=db,
            action="generate_receipt",
            entity="receipt",
            entity_id=receipt.id,
            performed_by_user_id=performed_by_user_id,
            changes={"order_id": str(order.id), "pdf_url": pdf_url}
        )
        return receipt

receipt_service = ReceiptService()
