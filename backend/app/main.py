from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import RedirectResponse

from app.core.config import settings
from app.routers import auth, categories, menu_items, customers, orders, payments, refunds, receipts, webhook_events, audit_logs, users, checkout

tags_metadata = [
    {"name": "Health", "description": "Health check ping endpoints for all routers."},
    {"name": "Auth", "description": "Authentication: register and login."},
    {"name": "Categories", "description": "Menu category management."},
    {"name": "Menu Items", "description": "Menu item management with options."},
    {"name": "Customers", "description": "Customer profile CRUD (walk-in and registered)."},
    {"name": "Orders", "description": "Order lifecycle management: create, update status, and delete."},
    {"name": "Payments", "description": "Payment processing: single and split payments, change calculation."},
    {"name": "Receipts", "description": "Auto-generated receipts — read-only. Created when an order is fully paid."},
    {"name": "Refunds", "description": "Refund processing linked to payments and orders."},
    {"name": "Webhook Events", "description": "Webhook event logging and retrieval."},
    {"name": "Audit Logs", "description": "Read-only audit trail of all system actions."},
    {"name": "Users", "description": "User profile management and stats."},
]

from contextlib import asynccontextmanager
from app.models.base import Base
import app.models  # ensures all models are imported
from app.database.session import engine

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    openapi_tags=tags_metadata,
    description="YumGo Restaurant Management API — full REST API for orders, payments, receipts, refunds, customers, webhooks, and audit logs.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root redirect to API version
@app.get("/", include_in_schema=False)
async def root():
    return RedirectResponse(url=settings.API_V1_STR)

# Register routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(categories.router, prefix=settings.API_V1_STR)
app.include_router(menu_items.router, prefix=settings.API_V1_STR)
app.include_router(customers.router, prefix=settings.API_V1_STR)
app.include_router(orders.router, prefix=settings.API_V1_STR)
app.include_router(payments.router, prefix=settings.API_V1_STR)
app.include_router(refunds.router, prefix=settings.API_V1_STR)
app.include_router(receipts.router, prefix=settings.API_V1_STR)
app.include_router(webhook_events.router, prefix=settings.API_V1_STR)
app.include_router(audit_logs.router, prefix=settings.API_V1_STR)
app.include_router(users.router, prefix=settings.API_V1_STR)
app.include_router(checkout.router, prefix=settings.API_V1_STR)
