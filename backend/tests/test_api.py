"""
Automated tests for YumGo REST API.
Covers: Order CRUD, Customer CRUD, Payment flow, Split payments, Receipt generation, Refunds, Audit Logs.
"""

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select
from app.models.payment_method import PaymentMethod

from app.main import app
from app.database import get_db
from app.models.base import Base
from app.core.config import settings

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

TEST_DB_URL = str(settings.DATABASE_URL)

@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    test_engine = create_async_engine(TEST_DB_URL, echo=False, future=True)
    testing_session_local = sessionmaker(bind=test_engine, class_=AsyncSession, expire_on_commit=False, autoflush=False)

    # Seed default payment method if not exists
    async with testing_session_local() as session:
        res = await session.execute(select(PaymentMethod))
        pm = res.scalars().first()
        if not pm:
            pm = PaymentMethod(
                name="Cash",
                category="cash",
                is_active=True,
                supports_usd=True
            )
            session.add(pm)
            await session.commit()

    app.state.testing_session_local = testing_session_local

    async def override_get_db():
        async with testing_session_local() as session:
            try:
                yield session
            finally:
                await session.close()

    app.dependency_overrides[get_db] = override_get_db
    yield
    app.dependency_overrides.pop(get_db, None)
    if hasattr(app.state, "testing_session_local"):
        delattr(app.state, "testing_session_local")
    await test_engine.dispose()


@pytest_asyncio.fixture
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac


@pytest_asyncio.fixture
async def auth_headers(client: AsyncClient):
    """Register a test user and return bearer auth headers."""
    resp = await client.post("/api/v1/auth/register", json={
        "email": "teststaff_yumgo@gmail.com",
        "password": "testpass123",
        "first_name": "Test",
        "last_name": "Staff",
        "role": "staff"
    })
    # If already registered, login instead
    if resp.status_code == 400 or resp.status_code == 422:
        resp = await client.post("/api/v1/auth/login", json={
            "email": "teststaff_yumgo@gmail.com",
            "password": "testpass123"
        })
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# Customer Tests
# ---------------------------------------------------------------------------

class TestCustomers:
    @pytest.mark.asyncio
    async def test_create_customer(self, client, auth_headers):
        resp = await client.post("/api/v1/customers/", headers=auth_headers, json={
            "name": "John Doe",
            "email": "john.doe@example.com",
            "phone": "+855-12-345-678",
            "address": {"city": "Phnom Penh", "street": "123 Monivong Blvd"},
            "loyalty_points": 0
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["name"] == "John Doe"
        return data["data"]["id"]

    @pytest.mark.asyncio
    async def test_list_customers(self, client, auth_headers):
        resp = await client.get("/api/v1/customers/", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert isinstance(data["data"], list)

    @pytest.mark.asyncio
    async def test_get_customer(self, client, auth_headers):
        # First create one
        create_resp = await client.post("/api/v1/customers/", headers=auth_headers, json={
            "name": "Jane Smith",
            "email": "jane.smith@example.com",
            "phone": "+855-12-987-654"
        })
        assert create_resp.status_code == 201
        customer_id = create_resp.json()["data"]["id"]

        resp = await client.get(f"/api/v1/customers/{customer_id}", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["id"] == customer_id

    @pytest.mark.asyncio
    async def test_update_customer(self, client, auth_headers):
        create_resp = await client.post("/api/v1/customers/", headers=auth_headers, json={
            "name": "Update Me",
            "phone": "+855-11-000-111"
        })
        assert create_resp.status_code == 201
        customer_id = create_resp.json()["data"]["id"]

        resp = await client.put(f"/api/v1/customers/{customer_id}", headers=auth_headers, json={
            "name": "Updated Name",
            "loyalty_points": 50
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["name"] == "Updated Name"
        assert data["data"]["loyalty_points"] == 50

    @pytest.mark.asyncio
    async def test_delete_customer(self, client, auth_headers):
        create_resp = await client.post("/api/v1/customers/", headers=auth_headers, json={
            "name": "Delete Me"
        })
        assert create_resp.status_code == 201
        customer_id = create_resp.json()["data"]["id"]

        resp = await client.delete(f"/api/v1/customers/{customer_id}", headers=auth_headers)
        assert resp.status_code == 200
        assert resp.json()["success"] is True

        # Confirm it's gone
        get_resp = await client.get(f"/api/v1/customers/{customer_id}", headers=auth_headers)
        assert get_resp.status_code == 404


# ---------------------------------------------------------------------------
# Order Tests
# ---------------------------------------------------------------------------

class TestOrders:
    @pytest.mark.asyncio
    async def test_create_order_walk_in(self, client, auth_headers):
        """Walk-in order without customer_id."""
        resp = await client.post("/api/v1/orders/", headers=auth_headers, json={
            "order_type": "walk_in",
            "note": "No spicy",
            "discount_cents": 0,
            "items": []
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["order_type"] == "walk_in"
        assert data["data"]["order_number"].startswith("ORD-")
        return data["data"]["id"]

    @pytest.mark.asyncio
    async def test_list_orders(self, client, auth_headers):
        resp = await client.get("/api/v1/orders/", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert isinstance(data["data"], list)

    @pytest.mark.asyncio
    async def test_get_order(self, client, auth_headers):
        create_resp = await client.post("/api/v1/orders/", headers=auth_headers, json={
            "order_type": "dine_in",
            "items": []
        })
        assert create_resp.status_code == 201
        order_id = create_resp.json()["data"]["id"]

        resp = await client.get(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["id"] == order_id

    @pytest.mark.asyncio
    async def test_update_order_status_lifecycle(self, client, auth_headers):
        """Test full order status lifecycle."""
        create_resp = await client.post("/api/v1/orders/", headers=auth_headers, json={
            "order_type": "dine_in",
            "items": []
        })
        assert create_resp.status_code == 201
        order_id = create_resp.json()["data"]["id"]

        # pending -> confirmed
        for new_status in ["confirmed", "preparing", "ready", "served"]:
            resp = await client.patch(
                f"/api/v1/orders/{order_id}/status",
                headers=auth_headers,
                json={"status": new_status}
            )
            assert resp.status_code == 200
            assert resp.json()["data"]["status"] == new_status

    @pytest.mark.asyncio
    async def test_delete_order(self, client, auth_headers):
        create_resp = await client.post("/api/v1/orders/", headers=auth_headers, json={
            "order_type": "takeaway",
            "items": []
        })
        assert create_resp.status_code == 201
        order_id = create_resp.json()["data"]["id"]

        resp = await client.delete(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert resp.status_code == 200
        assert resp.json()["success"] is True

        get_resp = await client.get(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert get_resp.status_code == 404


# ---------------------------------------------------------------------------
# Audit Log Tests
# ---------------------------------------------------------------------------

class TestAuditLogs:
    @pytest.mark.asyncio
    async def test_list_audit_logs(self, client, auth_headers):
        # Create something first to generate audit logs
        await client.post("/api/v1/customers/", headers=auth_headers, json={"name": "Audit Test"})

        resp = await client.get("/api/v1/audit-logs/", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert isinstance(data["data"], list)


# ---------------------------------------------------------------------------
# Webhook Events Tests
# ---------------------------------------------------------------------------

class TestWebhookEvents:
    @pytest.mark.asyncio
    async def test_log_webhook_event(self, client, auth_headers):
        resp = await client.post("/api/v1/webhook-events/", headers=auth_headers, json={
            "event_type": "order.completed",
            "payload": {"order_id": "e3fcad99-0000-0000-0000-000000000001", "status": "completed"}
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["success"] is True
        assert data["data"]["event_type"] == "order.completed"
        assert data["data"]["status"] == "processed"

    @pytest.mark.asyncio
    async def test_list_webhook_events(self, client, auth_headers):
        resp = await client.get("/api/v1/webhook-events/", headers=auth_headers)
        assert resp.status_code == 200
        data = resp.json()
        assert data["success"] is True
        assert isinstance(data["data"], list)


# ---------------------------------------------------------------------------
# Payment, Split Payment, Receipt & Refund Tests
# ---------------------------------------------------------------------------

class TestPaymentsReceiptsAndRefunds:
    @pytest.mark.asyncio
    async def test_payment_and_receipt_flow(self, client, auth_headers):
        # 1. Create a menu item first (need it for pricing in order)
        # Create a category first
        cat_resp = await client.post("/api/v1/categories/", headers=auth_headers, json={
            "name": "Burgers",
            "description": "Tasty burgers"
        })
        assert cat_resp.status_code == 201
        category_id = cat_resp.json()["id"]

        # Create menu item
        menu_resp = await client.post("/api/v1/menu-items/", headers=auth_headers, json={
            "name": "Classic Burger",
            "price_cents": 1000, # $10.00
            "category_id": category_id
        })
        assert menu_resp.status_code == 201
        menu_item_id = menu_resp.json()["id"]

        # 2. Get the default payment method ID
        async with app.state.testing_session_local() as db:
            # Fetch payment method directly from database
            res_pm = await db.execute(select(PaymentMethod))
            pm = res_pm.scalars().first()
            payment_method_id = str(pm.id)

        # 3. Create an order with 1 item
        order_resp = await client.post("/api/v1/orders/", headers=auth_headers, json={
            "order_type": "walk_in",
            "discount_cents": 200, # $2.00 discount
            "items": [
                {
                    "menu_item_id": menu_item_id,
                    "quantity": 2 # 2 * $10.00 = $20.00 subtotal
                }
            ]
        })
        assert order_resp.status_code == 201
        order_data = order_resp.json()["data"]
        order_id = order_data["id"]
        # subtotal: 2000, discount: 200, tax: 10% of 1800 = 180. Total: 1980 cents
        assert order_data["subtotal_cents"] == 2000
        assert order_data["discount_cents"] == 200
        assert order_data["tax_cents"] == 180
        assert order_data["total_cents"] == 1980

        # 4. Make a partial payment (Split payment) - e.g. pay 1000 cents
        pay_resp1 = await client.post("/api/v1/payments/", headers=auth_headers, json={
            "order_id": order_id,
            "payment_method_id": payment_method_id,
            "amount_cents": 1000
        })
        assert pay_resp1.status_code == 201
        assert pay_resp1.json()["data"]["status"] == "completed"

        # Verify order is partially paid
        get_order_resp = await client.get(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert get_order_resp.json()["data"]["payment_status"] == "partially_paid"

        # Verify no receipt is generated yet
        receipt_resp = await client.get(f"/api/v1/orders/{order_id}/receipt", headers=auth_headers)
        assert receipt_resp.status_code == 404

        # 5. Make the second payment with change calculation (e.g. pay 1200 cents, remaining was 980 cents)
        pay_resp2 = await client.post("/api/v1/payments/", headers=auth_headers, json={
            "order_id": order_id,
            "payment_method_id": payment_method_id,
            "amount_cents": 1200
        })
        assert pay_resp2.status_code == 201
        # Change should be 1200 - 980 = 220 cents ($2.20)
        assert pay_resp2.json()["data"]["change_cents"] == 220

        # Verify order is fully paid
        get_order_resp = await client.get(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert get_order_resp.json()["data"]["payment_status"] == "paid"

        # Verify receipt is automatically generated now
        receipt_resp = await client.get(f"/api/v1/orders/{order_id}/receipt", headers=auth_headers)
        assert receipt_resp.status_code == 200
        assert receipt_resp.json()["success"] is True
        assert receipt_resp.json()["data"]["order_id"] == order_id
        receipt_id = receipt_resp.json()["data"]["id"]

        # Verify receipts list
        receipts_list = await client.get("/api/v1/receipts/", headers=auth_headers)
        assert receipts_list.status_code == 200
        assert any(r["id"] == receipt_id for r in receipts_list.json()["data"])

        # 6. Refund the first payment (1000 cents)
        payment_id = pay_resp1.json()["data"]["id"]
        refund_resp = await client.post("/api/v1/refunds/", headers=auth_headers, json={
            "payment_id": payment_id,
            "amount_cents": 1000,
            "reason": "Customer changed mind"
        })
        assert refund_resp.status_code == 201
        assert refund_resp.json()["data"]["status"] == "completed"

        # Verify payment is refunded
        get_payment_resp = await client.get(f"/api/v1/payments/{payment_id}", headers=auth_headers)
        assert get_payment_resp.json()["data"]["status"] == "refunded"

        # Verify order status changed back to partially_paid
        get_order_resp = await client.get(f"/api/v1/orders/{order_id}", headers=auth_headers)
        assert get_order_resp.json()["data"]["payment_status"] == "partially_paid"
