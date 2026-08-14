from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
import re
from uuid import UUID

from app.database import get_db
from app.models.menu_item import MenuItem
from app.models.menu_option import MenuOption
from app.models.category import Category
from app.schemas.menu_item import MenuItemCreate, MenuItemUpdate, MenuItemResponse

router = APIRouter()

def slugify(text: str) -> str:
    """Simple slug generator for menu item names."""
    text = text.lower().strip()
    text = re.sub(r"[\s]+", "-", text)
    text = re.sub(r"[^\w\-]", "", text)
    text = re.sub(r"\-+", "-", text)
    return text

@router.get("/menu-items/", response_model=List[MenuItemResponse], tags=["Menu Items"])
async def list_menu_items(
    category_slug: Optional[str] = Query(None, description="Filter by category slug"),
    db: AsyncSession = Depends(get_db),
):
    """Return all menu items, optionally filtered by category slug."""
    query = select(MenuItem).options(selectinload(MenuItem.options))
    if category_slug:
        query = (
            query
            .join(Category, MenuItem.category_id == Category.id)
            .where(Category.slug == category_slug)
        )
    result = await db.execute(query)
    return result.scalars().all()

@router.get("/menu-items/{item_id}", response_model=MenuItemResponse, tags=["Menu Items"])
async def get_menu_item(item_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(MenuItem)
        .options(selectinload(MenuItem.options))
        .where(MenuItem.id == str(item_id))
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item

@router.post("/menu-items/", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED, tags=["Menu Items"])
async def create_menu_item(payload: MenuItemCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).where(Category.id == str(payload.category_id)))
    category = result.scalars().first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    base_slug = slugify(payload.slug or payload.name)
    slug = base_slug
    suffix = 1
    while True:
        existing = await db.execute(select(MenuItem).where(MenuItem.slug == slug))
        if not existing.scalars().first():
            break
        slug = f"{base_slug}-{suffix}"
        suffix += 1
    item = MenuItem(
        name=payload.name,
        slug=slug,
        description=payload.description,
        image_url=payload.image_url,
        price_cents=payload.price_cents,
        calories=payload.calories,
        dietary=payload.dietary,
        is_popular=payload.is_popular or False,
        prep_time_minutes=payload.prep_time_minutes,
        category_id=payload.category_id,
    )
    db.add(item)
    await db.flush()
    if payload.options:
        for opt in payload.options:
            option = MenuOption(
                name=opt.get("name", ""),
                price_cents=int(opt.get("price_cents", 0)),
                menu_item_id=item.id,
            )
            db.add(option)
    await db.commit()
    await db.refresh(item)
    result2 = await db.execute(
        select(MenuItem).options(selectinload(MenuItem.options)).where(MenuItem.id == item.id)
    )
    return result2.scalars().first()

@router.put("/menu-items/{item_id}", response_model=MenuItemResponse, tags=["Menu Items"])
async def update_menu_item(item_id: UUID, payload: MenuItemUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(MenuItem)
        .options(selectinload(MenuItem.options))
        .where(MenuItem.id == str(item_id))
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    if payload.name is not None:
        item.name = payload.name
        base_slug = slugify(payload.slug or payload.name)
        slug = base_slug
        suffix = 1
        while True:
            existing = await db.execute(
                select(MenuItem).where(MenuItem.slug == slug, MenuItem.id != str(item_id))
            )
            if not existing.scalars().first():
                break
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        item.slug = slug
    if payload.slug is not None and payload.name is None:
        item.slug = payload.slug
    if payload.description is not None:
        item.description = payload.description
    if payload.image_url is not None:
        item.image_url = payload.image_url
    if payload.price_cents is not None:
        item.price_cents = payload.price_cents
    if payload.calories is not None:
        item.calories = payload.calories
    if payload.dietary is not None:
        item.dietary = payload.dietary
    if payload.is_popular is not None:
        item.is_popular = payload.is_popular
    if payload.prep_time_minutes is not None:
        item.prep_time_minutes = payload.prep_time_minutes
    if payload.category_id is not None:
        item.category_id = payload.category_id
    await db.commit()
    await db.refresh(item)
    result2 = await db.execute(
        select(MenuItem).options(selectinload(MenuItem.options)).where(MenuItem.id == item.id)
    )
    return result2.scalars().first()

@router.delete("/menu-items/{item_id}", status_code=status.HTTP_200_OK, tags=["Menu Items"])
async def delete_menu_item(item_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MenuItem).options(selectinload(MenuItem.order_items)).where(MenuItem.id == item_id))
    item = result.scalars().first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    # Delete associated order items first to satisfy FK constraints
    for order_item in item.order_items:
        await db.delete(order_item)
    await db.delete(item)
    await db.commit()
    return {"detail": "Menu item deleted"}
