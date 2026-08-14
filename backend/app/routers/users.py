from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_, func
from typing import List, Optional
from uuid import UUID
from datetime import datetime

from app.database import get_db
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.base import SuccessEnvelope, ErrorEnvelope
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.role import RoleEnum
from app.services.auth import get_password_hash

router = APIRouter()

@router.get("/users/ping", tags=["Health"], operation_id="users_ping")
async def ping():
    return {"message": "users router is operational"}

@router.get(
    "/users/stats",
    tags=["Users"],
    summary="Get user stats",
    description="Get user stats (Total, Active, Inactive, Admins, Staff) for cards.",
)
async def get_user_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Total
    total_res = await db.execute(select(func.count(User.id)))
    total = total_res.scalar_one()
    
    # Active
    active_res = await db.execute(select(func.count(User.id)).where(User.is_active == True))
    active = active_res.scalar_one()
    
    # Inactive
    inactive_res = await db.execute(select(func.count(User.id)).where(User.is_active == False))
    inactive = inactive_res.scalar_one()
    
    # Admins
    admins_res = await db.execute(select(func.count(User.id)).where(User.role == RoleEnum.ADMIN))
    admins = admins_res.scalar_one()
    
    # Staff
    staff_res = await db.execute(select(func.count(User.id)).where(User.role == RoleEnum.STAFF))
    staff = staff_res.scalar_one()
    
    return SuccessEnvelope(
        message="User stats retrieved successfully.",
        data={
            "total": total,
            "active": active,
            "inactive": inactive,
            "admins": admins,
            "staff": staff
        }
    )

@router.get(
    "/users/",
    response_model=SuccessEnvelope[List[UserResponse]],
    tags=["Users"],
    summary="List users",
    description="Retrieve list of registered users. Requires authentication.",
)
async def list_users(
    skip: int = 0,
    limit: int = 100,
    role: Optional[str] = None,
    status_filter: Optional[str] = None,
    q: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(User)
    conditions = []
    
    if role and role.lower() != 'all':
        try:
            conditions.append(User.role == RoleEnum(role.lower()))
        except ValueError:
            pass
    if status_filter and status_filter.lower() != 'all':
        is_active = status_filter.lower() == "active"
        conditions.append(User.is_active == is_active)
    if q:
        q_wildcard = f"%{q}%"
        conditions.append(
            or_(
                User.first_name.ilike(q_wildcard),
                User.last_name.ilike(q_wildcard),
                User.email.ilike(q_wildcard)
            )
        )
        
    if conditions:
        query = query.where(and_(*conditions))
        
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()
    # Convert ORM models to Pydantic response models
    user_responses = [UserResponse.from_orm(u) for u in users]
    return SuccessEnvelope(
        message="Users retrieved successfully.",
        data=user_responses
    )

@router.post(
    "/users/",
    response_model=SuccessEnvelope[UserResponse],
    status_code=status.HTTP_201_CREATED,
    tags=["Users"],
    summary="Create user",
    description="Create a new user profile. Requires authentication.",
)
async def create_user(
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = await db.execute(select(User).where(User.email == payload.email))
    if existing.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    role_val = RoleEnum.CUSTOMER
    if payload.role:
        try:
            role_val = RoleEnum(payload.role.lower())
        except ValueError:
            pass
            
    db_user = User(
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        first_name=payload.first_name,
        last_name=payload.last_name,
        role=role_val,
        is_active=True
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return SuccessEnvelope(
        message="User created successfully.",
        data=db_user
    )

@router.put(
    "/users/{id}",
    response_model=SuccessEnvelope[UserResponse],
    tags=["Users"],
    summary="Update user",
    description="Update an existing user profile. Requires authentication.",
)
async def update_user(
    id: UUID,
    payload: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(User).where(User.id == id))
    db_user = result.scalars().first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if payload.first_name is not None:
        db_user.first_name = payload.first_name
    if payload.last_name is not None:
        db_user.last_name = payload.last_name
    if payload.role is not None:
        try:
            db_user.role = RoleEnum(payload.role.lower())
        except ValueError:
            pass
    if payload.is_active is not None:
        db_user.is_active = payload.is_active
        
    db_user.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(db_user)
    return SuccessEnvelope(
        message="User updated successfully.",
        data=db_user
    )

@router.delete(
    "/users/{id}",
    response_model=SuccessEnvelope[dict],
    tags=["Users"],
    summary="Delete user",
    description="Delete a user profile. Requires authentication.",
)
async def delete_user(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(User).where(User.id == id))
    db_user = result.scalars().first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    await db.delete(db_user)
    await db.commit()
    return SuccessEnvelope(
        message="User deleted successfully.",
        data={"id": str(id)}
    )
