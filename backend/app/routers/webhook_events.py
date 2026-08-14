from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.webhook_event import WebhookEventCreate, WebhookEventResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.webhook_service import webhook_service
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/webhook-events/ping", tags=["Health"], operation_id="webhook_events_ping")
async def ping():
    return {"message": "webhook_events router is operational"}

@router.get(
    "/webhook-events/",
    response_model=SuccessEnvelope[List[WebhookEventResponse]],
    tags=["Webhook Events"],
    summary="List webhook events",
    description="Retrieve a paginated list of logged webhook events. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_webhook_events(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    events = await webhook_service.get_events(db, skip=skip, limit=limit)
    return SuccessEnvelope(
        message="Webhook events retrieved successfully.",
        data=events
    )

@router.get(
    "/webhook-events/{id}",
    response_model=SuccessEnvelope[WebhookEventResponse],
    tags=["Webhook Events"],
    summary="Get webhook event by ID",
    description="Retrieve a specific webhook event by UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Webhook event not found"}
    }
)
async def get_webhook_event(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = await webhook_service.get_event(db, id)
    if not event:
        raise HTTPException(status_code=404, detail="Webhook event not found")
    return SuccessEnvelope(
        message="Webhook event retrieved successfully.",
        data=event
    )

@router.post(
    "/webhook-events/",
    response_model=SuccessEnvelope[WebhookEventResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Webhook Events"],
    summary="Log webhook event",
    description=(
        "Log or simulate a webhook event (e.g. order.completed, payment.received). "
        "Events are stored with their payload and marked as processed. "
        "Requires authentication."
    ),
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def create_webhook_event(
    payload: WebhookEventCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = await webhook_service.log_webhook_event(db, payload, performed_by_user_id=current_user.id)
    return SuccessEnvelope(
        message="Webhook event logged successfully.",
        data=event
    )
