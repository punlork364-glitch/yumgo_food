from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.webhook_event_repository import webhook_event_repository
from app.models.webhook_event import WebhookEvent
from app.schemas.webhook_event import WebhookEventCreate
from app.services.audit_log_service import audit_log_service
from uuid import UUID
from datetime import datetime
from typing import Optional, List

class WebhookService:
    async def get_event(self, db: AsyncSession, event_id: UUID) -> Optional[WebhookEvent]:
        return await webhook_event_repository.get(db, event_id)

    async def get_events(self, db: AsyncSession, skip: int = 0, limit: int = 100) -> List[WebhookEvent]:
        return await webhook_event_repository.get_multi(db, skip=skip, limit=limit)

    async def log_webhook_event(self, db: AsyncSession, payload: WebhookEventCreate, performed_by_user_id: Optional[UUID] = None) -> WebhookEvent:
        obj_in = payload.model_dump()
        obj_in["status"] = "processed"
        obj_in["processed_at"] = datetime.utcnow()
        
        event = await webhook_event_repository.create(db, obj_in=obj_in)

        await audit_log_service.log_action(
            db=db,
            action="receive",
            entity="webhook_event",
            entity_id=event.id,
            performed_by_user_id=performed_by_user_id,
            changes={"event_type": event.event_type}
        )
        return event

webhook_service = WebhookService()
