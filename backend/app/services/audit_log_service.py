from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.audit_log_repository import audit_log_repository
from app.schemas.audit_log import AuditLogResponse
from uuid import UUID
from typing import Optional, Dict, Any

class AuditLogService:
    async def log_action(
        self,
        db: AsyncSession,
        action: str,
        entity: str,
        entity_id: UUID,
        performed_by_user_id: Optional[UUID] = None,
        changes: Optional[Dict[str, Any]] = None,
    ):
        obj_in = {
            "action": action,
            "entity": entity,
            "entity_id": entity_id,
            "performed_by_user_id": performed_by_user_id,
            "changes": changes,
        }
        return await audit_log_repository.create(db, obj_in=obj_in)

    async def get_logs(self, db: AsyncSession, skip: int = 0, limit: int = 100):
        return await audit_log_repository.get_multi(db, skip=skip, limit=limit)

    async def get_log(self, db: AsyncSession, id: UUID):
        return await audit_log_repository.get(db, id)

audit_log_service = AuditLogService()
