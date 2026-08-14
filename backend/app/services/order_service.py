from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.repositories.order_repository import order_repository
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.menu_item import MenuItem
from app.models.menu_option import MenuOption
from app.schemas.order import OrderCreate, OrderUpdate
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from datetime import datetime, date
import random
from typing import Optional, List

class OrderService:
    async def generate_order_number(self, db: AsyncSession) -> str:
        date_str = datetime.utcnow().strftime("%Y%m%d")
        while True:
            rand_num = random.randint(1000, 9999)
            order_num = f"ORD-{date_str}-{rand_num}"
            # Check uniqueness
            existing = await order_repository.get_by_order_number(db, order_num)
            if not existing:
                return order_num

    async def calculate_totals(self, db: AsyncSession, order: Order):
        # Calculate subtotal from order items
        subtotal = 0
        for item in order.items:
            # Re-calculate unit price based on menu item + options to be safe
            unit_price, options_list = await self.calculate_item_price(db, item.menu_item_id, item.options)
            item.unit_price_cents = unit_price
            item.options = {"options_detail": options_list} if options_list else item.options
            subtotal += item.unit_price_cents * item.quantity

        order.subtotal_cents = subtotal
        # Apply discount
        discount = order.discount_cents
        if discount > subtotal:
            discount = subtotal
            order.discount_cents = discount

        # Apply 10% tax on subtotal after discount
        taxable_amount = subtotal - discount
        order.tax_cents = int(taxable_amount * 0.1)  # 10% tax rate

        # Grand total
        order.total_cents = taxable_amount + order.tax_cents
        db.add(order)
        await db.commit()

    async def calculate_item_price(self, db: AsyncSession, menu_item_id: UUID, options: Optional[dict]) -> tuple[int, list]:
        result = await db.execute(select(MenuItem).where(MenuItem.id == menu_item_id))
        menu_item = result.scalars().first()
        if not menu_item:
            raise ValueError(f"Menu item with ID {menu_item_id} not found")
        
        unit_price = menu_item.price_cents
        options_list = []

        if options:
            # Handle multiple formats of options
            names_to_check = []
            if "options" in options:
                names_to_check = options["options"]
            elif "options_detail" in options:
                names_to_check = [o["name"] for o in options["options_detail"]]
            
            if names_to_check:
                res_opts = await db.execute(
                    select(MenuOption)
                    .where(MenuOption.menu_item_id == menu_item_id, MenuOption.name.in_(names_to_check))
                )
                db_opts = res_opts.scalars().all()
                for opt in db_opts:
                    unit_price += opt.price_cents
                    options_list.append({"name": opt.name, "price_cents": opt.price_cents})

        return unit_price, options_list

    async def create_order(self, db: AsyncSession, payload: OrderCreate, performed_by_user_id: Optional[UUID] = None) -> Order:
        order_number = await self.generate_order_number(db)
        
        order = Order(
            customer_id=payload.customer_id,
            order_number=order_number,
            status=OrderStatus.PENDING,
            order_type=payload.order_type,
            payment_status="pending",
            discount_cents=payload.discount_cents,
            shipping_address=payload.shipping_address,
            note=payload.note,
        )
        db.add(order)
        await db.commit()
        await db.refresh(order)

        # Create nested items
        for item_data in payload.items:
            unit_price, options_list = await self.calculate_item_price(db, item_data.menu_item_id, item_data.options)
            order_item = OrderItem(
                order_id=order.id,
                menu_item_id=item_data.menu_item_id,
                quantity=item_data.quantity,
                unit_price_cents=unit_price,
                options={"options_detail": options_list} if options_list else item_data.options
            )
            db.add(order_item)
        
        await db.commit()
        
        # Load order with relations and calculate totals
        order = await order_repository.get_with_items(db, order.id)
        await self.calculate_totals(db, order)

        await audit_log_service.log_action(
            db=db,
            action="create",
            entity="order",
            entity_id=order.id,
            performed_by_user_id=performed_by_user_id,
            changes={"order_number": order.order_number, "total_cents": order.total_cents}
        )
        return order

    async def get_order(self, db: AsyncSession, order_id: UUID) -> Optional[Order]:
        return await order_repository.get_with_items(db, order_id)

    async def get_orders(self, db: AsyncSession, skip: int = 0, limit: int = 200) -> List[Order]:
        """Retrieve orders with all relations (customer, items + menu_item) eager-loaded."""
        result = await db.execute(
            select(Order)
            .where(Order.deleted_at.is_(None))
            .options(
                selectinload(Order.items).selectinload(OrderItem.menu_item),
                selectinload(Order.payments),
                selectinload(Order.customer)
            )
            .order_by(Order.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_orders_summary(self, db: AsyncSession) -> dict:
        """Return summary stats: orders today, revenue today (cents), pending count."""
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

        # Count orders today
        orders_today_result = await db.execute(
            select(func.count(Order.id))
            .where(
                Order.deleted_at.is_(None),
                Order.created_at >= today_start
            )
        )
        orders_today = orders_today_result.scalar() or 0

        # Revenue today (sum of total_cents for non-cancelled orders today)
        revenue_result = await db.execute(
            select(func.coalesce(func.sum(Order.total_cents), 0))
            .where(
                Order.deleted_at.is_(None),
                Order.created_at >= today_start,
                Order.status != OrderStatus.CANCELLED
            )
        )
        revenue_today_cents = revenue_result.scalar() or 0

        # Pending orders count (all time)
        pending_result = await db.execute(
            select(func.count(Order.id))
            .where(
                Order.deleted_at.is_(None),
                Order.status == OrderStatus.PENDING
            )
        )
        pending_count = pending_result.scalar() or 0

        return {
            "orders_today": orders_today,
            "revenue_today_cents": int(revenue_today_cents),
            "pending_count": pending_count,
        }

    async def update_order(self, db: AsyncSession, order_id: UUID, payload: OrderUpdate, performed_by_user_id: Optional[UUID] = None) -> Optional[Order]:
        order = await order_repository.get_with_items(db, order_id)
        if not order:
            return None

        update_data = payload.model_dump(exclude_unset=True)
        # Apply updates
        for field, value in update_data.items():
            setattr(order, field, value)

        await db.commit()
        # Recalculate totals
        await self.calculate_totals(db, order)

        await audit_log_service.log_action(
            db=db,
            action="update",
            entity="order",
            entity_id=order_id,
            performed_by_user_id=performed_by_user_id,
            changes=update_data
        )
        return order

    async def update_order_status(self, db: AsyncSession, order_id: UUID, status: OrderStatus, performed_by_user_id: Optional[UUID] = None) -> Optional[Order]:
        order = await order_repository.get_with_items(db, order_id)
        if not order:
            return None

        old_status = order.status
        order.status = status
        await db.commit()

        await audit_log_service.log_action(
            db=db,
            action="status_update",
            entity="order",
            entity_id=order_id,
            performed_by_user_id=performed_by_user_id,
            changes={"old_status": old_status, "new_status": status}
        )
        return order

    async def delete_order(self, db: AsyncSession, order_id: UUID, performed_by_user_id: Optional[UUID] = None) -> Optional[Order]:
        order = await order_repository.get(db, order_id)
        if not order:
            return None
        await order_repository.remove(db, id=order_id)
        await audit_log_service.log_action(
            db=db,
            action="delete",
            entity="order",
            entity_id=order_id,
            performed_by_user_id=performed_by_user_id,
            changes={"id": str(order_id)}
        )
        return order

order_service = OrderService()
