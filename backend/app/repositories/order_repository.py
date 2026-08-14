from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.repositories.base import BaseRepository
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.menu_item import MenuItem
from uuid import UUID

class OrderRepository(BaseRepository[Order]):
    def __init__(self):
        super().__init__(Order)

    async def get_by_order_number(self, db: AsyncSession, order_number: str) -> Optional[Order]:
        result = await db.execute(
            select(Order)
            .where(Order.order_number == order_number, Order.deleted_at.is_(None))
            .options(
                selectinload(Order.items).selectinload(OrderItem.menu_item),
                selectinload(Order.customer)
            )
        )
        return result.scalars().first()

    async def get_with_items(self, db: AsyncSession, id: UUID) -> Optional[Order]:
        result = await db.execute(
            select(Order)
            .where(Order.id == id, Order.deleted_at.is_(None))
            .options(
                selectinload(Order.items).selectinload(OrderItem.menu_item),
                selectinload(Order.payments),
                selectinload(Order.customer)
            )
        )
        return result.scalars().first()

order_repository = OrderRepository()
