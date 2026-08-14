from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.audit_log import AuditLogResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.audit_log_service import audit_log_service
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/audit-logs/ping", tags=["Health"], operation_id="audit_logs_ping")
async def ping():
    return {"message": "audit_logs router is operational"}

@router.get(
    "/audit-logs/",
    response_model=SuccessEnvelope[List[AuditLogResponse]],
    tags=["Audit Logs"],
    summary="List audit logs",
    description="Read-only endpoint to retrieve a paginated list of system audit logs. Tracks all create/update/delete operations. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_audit_logs(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    logs = await audit_log_service.get_logs(db, skip=skip, limit=limit)
    return SuccessEnvelope(
        message="Audit logs retrieved successfully.",
        data=logs
    )

@router.get(
    "/audit-logs/{id}",
    response_model=SuccessEnvelope[AuditLogResponse],
    tags=["Audit Logs"],
    summary="Get audit log by ID",
    description="Retrieve a specific audit log entry by UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Audit log not found"}
    }
)
async def get_audit_log(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    log = await audit_log_service.get_log(db, id)
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    return SuccessEnvelope(
        message="Audit log retrieved successfully.",
        data=log
    )
