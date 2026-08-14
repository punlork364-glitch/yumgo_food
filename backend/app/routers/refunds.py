from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.refund import RefundCreate, RefundResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.refund_service import refund_service
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/refunds/ping", tags=["Health"], operation_id="refunds_ping")
async def ping():
    return {"message": "refunds router is operational"}

@router.get(
    "/refunds/",
    response_model=SuccessEnvelope[List[RefundResponse]],
    tags=["Refunds"],
    summary="List refunds",
    description="Retrieve a paginated list of refunds. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_refunds(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    refunds = await refund_service.get_refunds(db, skip=skip, limit=limit)
    return SuccessEnvelope(
        message="Refunds retrieved successfully.",
        data=refunds
    )

@router.get(
    "/refunds/{id}",
    response_model=SuccessEnvelope[RefundResponse],
    tags=["Refunds"],
    summary="Get refund by ID",
    description="Retrieve full details of a refund by UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Refund not found"}
    }
)
async def get_refund(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    refund = await refund_service.get_refund(db, id)
    if not refund:
        raise HTTPException(status_code=404, detail="Refund not found")
    return SuccessEnvelope(
        message="Refund retrieved successfully.",
        data=refund
    )

@router.post(
    "/refunds/",
    response_model=SuccessEnvelope[RefundResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Refunds"],
    summary="Create refund",
    description=(
        "Process a refund for a completed payment. "
        "Validates that refund amount does not exceed payment amount. "
        "Updates payment status and order payment status accordingly. "
        "Requires authentication."
    ),
    responses={
        400: {"model": ErrorEnvelope, "description": "Business logic error (e.g. refund exceeds payment)"},
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def create_refund(
    payload: RefundCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        refund = await refund_service.create_refund(db, payload, performed_by_user_id=current_user.id)
        return SuccessEnvelope(
            message="Refund processed successfully.",
            data=refund
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
