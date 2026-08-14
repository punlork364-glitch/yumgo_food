from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.customer_repository import customer_repository
from app.schemas.customer import CustomerCreate, CustomerUpdate
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from typing import Optional

class CustomerService:
    async def get_customer(self, db: AsyncSession, customer_id: UUID):
        return await customer_repository.get(db, customer_id)

    async def get_customers(self, db: AsyncSession, skip: int = 0, limit: int = 100):
        return await customer_repository.get_multi(db, skip=skip, limit=limit)

    async def create_customer(self, db: AsyncSession, payload: CustomerCreate, performed_by_user_id: Optional[UUID] = None):
        obj_in = payload.model_dump()
        customer = await customer_repository.create(db, obj_in=obj_in)
        await audit_log_service.log_action(
            db=db,
            action="create",
            entity="customer",
            entity_id=customer.id,
            performed_by_user_id=performed_by_user_id,
            changes=obj_in
        )
        return customer

    async def update_customer(self, db: AsyncSession, customer_id: UUID, payload: CustomerUpdate, performed_by_user_id: Optional[UUID] = None):
        customer = await customer_repository.get(db, customer_id)
        if not customer:
            return None
        old_data = {
            "name": customer.name,
            "email": customer.email,
            "phone": customer.phone,
            "address": customer.address,
            "loyalty_points": customer.loyalty_points
        }
        update_data = payload.model_dump(exclude_unset=True)
        updated = await customer_repository.update(db, db_obj=customer, obj_in=update_data)
        
        changes = {k: {"old": old_data.get(k), "new": v} for k, v in update_data.items() if old_data.get(k) != v}
        if changes:
            await audit_log_service.log_action(
                db=db,
                action="update",
                entity="customer",
                entity_id=customer_id,
                performed_by_user_id=performed_by_user_id,
                changes=changes
            )
        return updated

    async def delete_customer(self, db: AsyncSession, customer_id: UUID, performed_by_user_id: Optional[UUID] = None):
        customer = await customer_repository.get(db, customer_id)
        if not customer:
            return None
        await customer_repository.remove(db, id=customer_id)
        await audit_log_service.log_action(
            db=db,
            action="delete",
            entity="customer",
            entity_id=customer_id,
            performed_by_user_id=performed_by_user_id,
            changes={"id": str(customer_id)}
        )
        return customer

customer_service = CustomerService()
