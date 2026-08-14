"""Authentication utilities for FastAPI.
Provides password hashing, verification, JWT token creation, and async user authentication.
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any

from passlib.context import CryptContext
from jose import jwt

from app.core.config import settings
from app.models import User
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

# Password hashing configuration
pwd_context = CryptContext(schemes=["bcrypt", "argon2"], deprecated="auto")

def get_password_hash(password: str) -> str:
    """Return a hash of the given password using bcrypt."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify ``plain_password`` against ``hashed_password``.
    Returns ``True`` if the password matches, ``False`` otherwise.
    """
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token.
    ``data`` is the payload (e.g. ``{"sub": user_id}``).
    ``expires_delta`` can override the default expiration minutes.
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire, "iat": datetime.utcnow()})
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)

async def authenticate_user(db: AsyncSession, email: str, password: str) -> Optional[User]:
    """Authenticate a user by ``email`` and ``password``.
    Returns the ``User`` instance on success or ``None`` on failure.
    """
    result = await db.execute(select(User).where(User.email == email))
    user: Optional[User] = result.scalars().first()
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user
