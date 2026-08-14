from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import re
import uuid

from app.database import get_db
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter()


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[\s]+', '-', text)
    text = re.sub(r'[^\w\-]', '', text)
    text = re.sub(r'\-+', '-', text)
    return text


@router.get("/categories/", response_model=List[CategoryResponse], tags=["Categories"])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).order_by(Category.order, Category.name))
    return result.scalars().all()


@router.post("/categories/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED, tags=["Categories"])
async def create_category(payload: CategoryCreate, db: AsyncSession = Depends(get_db)):
    base_slug = slugify(payload.name)
    slug = base_slug
    # Ensure unique slug
    suffix = 1
    while True:
        existing = await db.execute(select(Category).where(Category.slug == slug))
        if not existing.scalars().first():
            break
        slug = f"{base_slug}-{suffix}"
        suffix += 1

    category = Category(
        name=payload.name,
        slug=slug,
        description=payload.description,
        image_url=payload.image_url,
        is_popular=payload.is_popular or False,
        order=payload.order or 0,
    )
    db.add(category)
    await db.commit()
    await db.refresh(category)
    return category


@router.put("/categories/{category_id}", response_model=CategoryResponse, tags=["Categories"])
async def update_category(category_id: str, payload: CategoryUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).where(Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    if payload.name is not None:
        category.name = payload.name
        # Regenerate slug when name changes
        base_slug = slugify(payload.name)
        slug = base_slug
        suffix = 1
        while True:
            existing = await db.execute(
                select(Category).where(Category.slug == slug, Category.id != category_id)
            )
            if not existing.scalars().first():
                break
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        category.slug = slug

    if payload.description is not None:
        category.description = payload.description
    if payload.image_url is not None:
        category.image_url = payload.image_url
    if payload.is_popular is not None:
        category.is_popular = payload.is_popular
    if payload.order is not None:
        category.order = payload.order

    await db.commit()
    await db.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Categories"])
async def delete_category(category_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).where(Category.id == category_id))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.delete(category)
    await db.commit()
