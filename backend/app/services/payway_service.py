import hmac
import hashlib
import base64
import json
import httpx
from datetime import datetime
from typing import Dict, Any, Optional
from app.core.config import settings
from app.models.order import Order
from app.models.payment import Payment


class PayWayService:
    def __init__(self):
        self.merchant_id = settings.PAYWAY_MERCHANT_ID
        self.api_key = settings.PAYWAY_API_KEY
        self.base_url = settings.PAYWAY_BASE_URL
        self.return_url = settings.PAYWAY_RETURN_URL
        self.callback_url = settings.PAYWAY_CALLBACK_URL

    def generate_hash(self, concat_str: str) -> str:
        """
        Generate HMAC-SHA512 signature for ABA PayWay request.
        ABA PayWay requires concatenating field values in a fixed specific order
        (NOT sorted alphabetically) and signing with HMAC-SHA512 using the API key.
        """
        digest = hmac.new(
            self.api_key.encode("utf-8"),
            concat_str.encode("utf-8"),
            hashlib.sha512
        ).digest()

        return base64.b64encode(digest).decode("utf-8")

    def uuid_to_tran_id(self, uid: Any) -> str:
        """
        Convert UUID to 22-char URL-safe base64 string to fit in PayWay's 25-char limit.
        """
        import uuid
        if isinstance(uid, str):
            uid = uuid.UUID(uid)
        return base64.urlsafe_b64encode(uid.bytes).rstrip(b'=').decode('ascii')

    def tran_id_to_uuid(self, tran_id: str) -> Any:
        """
        Convert 22-char URL-safe base64 string back to standard UUID object.
        """
        import uuid
        # Add padding back
        padding = '=' * (4 - len(tran_id) % 4)
        decoded_bytes = base64.urlsafe_b64decode(tran_id + padding)
        return uuid.UUID(bytes=decoded_bytes)

    def build_items_b64(self, order: Order) -> str:
        """
        Build a base64-encoded JSON array of order items for PayWay.
        PayWay expects items as a base64-encoded JSON string with fields:
        name, quantity (string), price (decimal string).
        """
        items = []
        if hasattr(order, "items") and order.items:
            for item in order.items:
                name = (
                    item.menu_item.name
                    if (hasattr(item, "menu_item") and item.menu_item)
                    else f"Item {item.menu_item_id}"
                )
                items.append({
                    "name": name,
                    "quantity": str(item.quantity),
                    "price": f"{item.unit_price_cents / 100:.2f}"
                })
        else:
            # Fallback: send a single summary item
            items.append({
                "name": "YumGo Order",
                "quantity": "1",
                "price": f"{order.total_cents / 100:.2f}"
            })

        items_json = json.dumps(items, separators=(",", ":"))
        return base64.b64encode(items_json.encode("utf-8")).decode("utf-8")

    def prepare_checkout_payload(
        self,
        payment: Payment,
        order: Order,
        firstname: str = "YumGo",
        lastname: str = "Customer",
        email: str = "customer@yumgo.com",
        phone: str = "012345678",
        payment_option: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Prepare request parameters for PayWay hosted checkout.

        ABA PayWay hash signing field order (MUST be exact):
            req_time + merchant_id + tran_id + amount + items + currency
        """
        req_time = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        # Amount must be a decimal string with 2 decimal places (USD dollars)
        amount = f"{payment.amount_cents / 100:.2f}"
        currency = "USD"
        tran_id = self.uuid_to_tran_id(payment.id)
        # return_url must be a plain URL (not base64-encoded)
        return_url = f"{self.return_url}?order_id={order.id}"

        # Build items as base64-encoded JSON string (required by PayWay)
        items_b64 = self.build_items_b64(order)

        # --- Hash signing: STRICT field order required by PayWay ---
        # Order: req_time → merchant_id → tran_id → amount → items → currency
        concat_str = (
            req_time
            + self.merchant_id
            + tran_id
            + amount
            + items_b64
            + currency
        )
        hash_val = self.generate_hash(concat_str)

        # Full payload for the hidden-form POST to PayWay hosted gateway.
        # action_url is kept here so the frontend uses it as form.action,
        # but it must NOT be submitted as a hidden form field — the frontend
        # must exclude it when building <input type="hidden"> elements.
        payload = {
            "req_time": req_time,
            "merchant_id": self.merchant_id,
            "tran_id": tran_id,
            "amount": amount,
            "items": items_b64,
            "currency": currency,
            "firstname": firstname,
            "lastname": lastname,
            "email": email,
            "phone": phone,
            "return_url": return_url,
            "callback_url": self.callback_url,
            "hash": hash_val,
            "action_url": f"{self.base_url}/api/payment-gateway/v1/payments/purchase",
        }

        if payment_option:
            payload["payment_option"] = payment_option

        return payload

    async def check_transaction_status(self, tran_id: str) -> Dict[str, Any]:
        """
        Check transaction status using the PayWay Check Transaction API.
        Hash signing field order: req_time → merchant_id → tran_id
        """
        req_time = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        concat_str = req_time + self.merchant_id + tran_id
        hash_val = self.generate_hash(concat_str)

        payload = {
            "req_time": req_time,
            "merchant_id": self.merchant_id,
            "tran_id": tran_id,
            "hash": hash_val
        }

        api_url = f"{self.base_url}/api/payment-gateway/v1/payments/check-transaction-2"

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(api_url, data=payload, timeout=10.0)
                if response.status_code == 200:
                    return response.json()
                else:
                    return {"status": "error", "description": f"HTTP status {response.status_code}"}
            except Exception as e:
                return {"status": "error", "description": str(e)}


payway_service = PayWayService()

