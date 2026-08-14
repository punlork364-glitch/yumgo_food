# src/services/crud.py
"""Common CRUD operations for the authentication system.
These helpers are deliberately simple – they can be expanded later with
more complex business logic or transaction handling.
"""

from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models import User, RoleEnum
from app.services.auth import get_password_hash

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    """Return a ``User`` instance matching the given email, or ``None``.
    """
    result = await db.execute(select(User).where(User.email == email))
    return result.scalars().first()

async def create_user(
    db: AsyncSession,
    email: str,
    password: str,
    first_name: str,
    last_name: str,
    role: str = "staff",
) -> User:
    """Create a new ``User`` record.
    The password is hashed before storage. ``role`` must be a valid value of
    ``RoleEnum`` – we accept the string and convert it.
    """
    # Convert role string to enum; default to STAFF if unknown
    try:
        role_enum = RoleEnum(role)
    except ValueError:
        role_enum = RoleEnum.STAFF

    hashed = get_password_hash(password)
    user = User(
        email=email,
        hashed_password=hashed,
        first_name=first_name,
        last_name=last_name,
        role=role_enum,
        is_active=True,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user
