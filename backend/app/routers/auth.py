from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
import logging

from app.schemas.user import UserCreate
from app.schemas.token import Token
from app.services.auth import create_access_token, authenticate_user
from app.services.crud import create_user, get_user_by_email
from app.database import get_db
from pydantic import BaseModel, EmailStr

router = APIRouter()
logger = logging.getLogger("auth")

@router.get("/ping", tags=["Health"], name="ping_auth")
async def ping_auth():
    return {"message": "auth router is operational"}

@router.post("/auth/register", response_model=Token, tags=["Auth"], name="register_user")
async def register_user(user: UserCreate, db: AsyncSession = Depends(get_db)):
    # Check if user already exists
    existing = await get_user_by_email(db=db, email=user.email)
    if existing:
        logger.warning(f"Registration failed: Email {user.email} already exists")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    db_user = await create_user(
        db=db,
        email=user.email,
        password=user.password,
        first_name=user.first_name,
        last_name=user.last_name,
        role=user.role or "customer",
    )
    
    # Generate token for auto-login
    access_token = create_access_token(data={
        "sub": str(db_user.id),
        "email": db_user.email,
        "name": f"{db_user.first_name} {db_user.last_name}",
        "role": db_user.role.value if hasattr(db_user.role, "value") else str(db_user.role)
    })
    
    logger.info(f"User {user.email} registered and authenticated successfully")
    return Token(access_token=access_token, token_type="bearer")

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/auth/login", response_model=Token, tags=["Auth"], name="login_user")
async def login_user(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    # Authenticate user using JSON payload
    user = await authenticate_user(db=db, email=data.email, password=data.password)
    if not user:
        logger.warning(f"Failed login attempt: Invalid credentials for email: {data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if account is active
    if getattr(user, "is_active", True) is False:
        logger.warning(f"Failed login attempt: Account is inactive for email: {data.email}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Successful authentication
    logger.info(f"User {data.email} authenticated successfully")
    access_token = create_access_token(data={
        "sub": str(user.id),
        "email": user.email,
        "name": f"{user.first_name} {user.last_name}",
        "role": user.role.value if hasattr(user.role, "value") else str(user.role)
    })
    return Token(access_token=access_token, token_type="bearer")
