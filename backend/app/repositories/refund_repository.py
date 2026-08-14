from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.refund import Refund
from uuid import UUID

class RefundRepository(BaseRepository[Refund]):
    def __init__(self):
        super().__init__(Refund)

    async def get_by_payment_id(self, db: AsyncSession, payment_id: UUID) -> List[Refund]:
        result = await db.execute(
            select(Refund).where(Refund.payment_id == payment_id, Refund.deleted_at.is_(None))
        )
        return list(result.scalars().all())

refund_repository = RefundRepository()
