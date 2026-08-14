from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from app.database import get_db
from app.schemas.customer import CustomerCreate, CustomerUpdate, CustomerResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.services.customer_service import customer_service
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/customers/ping", tags=["Health"], operation_id="customers_ping")
async def ping():
    return {"message": "customers router is operational"}

@router.get(
    "/customers/",
    response_model=SuccessEnvelope[List[CustomerResponse]],
    tags=["Customers"],
    summary="List customers",
    description="Retrieve a paginated list of registered customers. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        403: {"model": ErrorEnvelope, "description": "Forbidden"}
    }
)
async def list_customers(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customers = await customer_service.get_customers(db, skip=skip, limit=limit)
    return SuccessEnvelope(
        message="Customers retrieved successfully.",
        data=customers
    )

@router.get(
    "/customers/{id}",
    response_model=SuccessEnvelope[CustomerResponse],
    tags=["Customers"],
    summary="Get customer by ID",
    description="Retrieve details of a customer by their unique UUID. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Customer not found"}
    }
)
async def get_customer(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = await customer_service.get_customer(db, id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return SuccessEnvelope(
        message="Customer retrieved successfully.",
        data=customer
    )

@router.post(
    "/customers/",
    response_model=SuccessEnvelope[CustomerResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Customers"],
    summary="Create customer",
    description="Create a new customer profile. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def create_customer(
    payload: CustomerCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        customer = await customer_service.create_customer(db, payload, performed_by_user_id=current_user.id)
        return SuccessEnvelope(
            message="Customer created successfully.",
            data=customer
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put(
    "/customers/{id}",
    response_model=SuccessEnvelope[CustomerResponse],
    tags=["Customers"],
    summary="Update customer",
    description="Update an existing customer profile. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Customer not found"},
        422: {"model": ErrorEnvelope, "description": "Validation error"}
    }
)
async def update_customer(
    id: UUID,
    payload: CustomerUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = await customer_service.update_customer(db, id, payload, performed_by_user_id=current_user.id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return SuccessEnvelope(
        message="Customer updated successfully.",
        data=customer
    )

@router.delete(
    "/customers/{id}",
    response_model=SuccessEnvelope[CustomerResponse],
    tags=["Customers"],
    summary="Delete customer",
    description="Delete a customer profile. Requires authentication.",
    responses={
        401: {"model": ErrorEnvelope, "description": "Unauthorized"},
        404: {"model": ErrorEnvelope, "description": "Customer not found"}
    }
)
async def delete_customer(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = await customer_service.delete_customer(db, id, performed_by_user_id=current_user.id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return SuccessEnvelope(
        message="Customer deleted successfully.",
        data=customer
    )
