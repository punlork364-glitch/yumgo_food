from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.receipt import ReceiptResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.receipt_service import receipt_service
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/receipts/ping", tags=["Health"], operation_id="receipts_ping")
async def ping():
    return {"message": "receipts router is operational"}

@router.get(
    "/receipts/",
    response_model=SuccessEnvelope[List[ReceiptResponse]],
    tags=["Receipts"],
    summary="List receipts",
    description="Retrieve a paginated list of generated receipts. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"}
    }
)
async def list_receipts(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    receipts = await receipt_service.get_receipts(db, skip=skip, limit=limit)
    return SuccessEnvelope(
        message="Receipts retrieved successfully.",
        data=receipts
    )

@router.get(
    "/receipts/{id}",
    response_model=SuccessEnvelope[ReceiptResponse],
    tags=["Receipts"],
    summary="Get receipt by ID",
    description="Retrieve details of a receipt by its unique UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Receipt not found"}
    }
)
async def get_receipt(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    receipt = await receipt_service.get_receipt(db, id)
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    return SuccessEnvelope(
        message="Receipt retrieved successfully.",
        data=receipt
    )

@router.get(
    "/orders/{id}/receipt",
    response_model=SuccessEnvelope[ReceiptResponse],
    tags=["Receipts"],
    summary="Get receipt by Order ID",
    description="Retrieve the automatically generated receipt linked to a specific Order UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Receipt not found for this order"}
    }
)
async def get_receipt_by_order(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    receipt = await receipt_service.get_receipt_by_order_id(db, id)
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found for this order")
    return SuccessEnvelope(
        message="Receipt retrieved successfully.",
        data=receipt
    )
