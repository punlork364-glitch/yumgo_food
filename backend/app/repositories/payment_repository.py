from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.payment import Payment
from uuid import UUID

class PaymentRepository(BaseRepository[Payment]):
    def __init__(self):
        super().__init__(Payment)

    async def get_by_order_id(self, db: AsyncSession, order_id: UUID) -> List[Payment]:
        result = await db.execute(
            select(Payment).where(Payment.order_id == order_id, Payment.deleted_at.is_(None))
        )
        return list(result.scalars().all())

payment_repository = PaymentRepository()
