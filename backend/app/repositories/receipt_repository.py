from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.receipt import Receipt
from uuid import UUID

class ReceiptRepository(BaseRepository[Receipt]):
    def __init__(self):
        super().__init__(Receipt)

    async def get_by_order_id(self, db: AsyncSession, order_id: UUID) -> Optional[Receipt]:
        result = await db.execute(
            select(Receipt).where(Receipt.order_id == order_id, Receipt.deleted_at.is_(None))
        )
        return result.scalars().first()

receipt_repository = ReceiptRepository()
