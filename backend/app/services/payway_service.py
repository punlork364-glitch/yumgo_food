import hmac
import hashlib
import base64
import json
import httpx
import logging
import secrets
import string
from datetime import datetime
from typing import Dict, Any, Optional
from app.core.config import settings
from app.models.order import Order
from app.models.payment import Payment

logger = logging.getLogger("payway")


class PayWayService:
    def __init__(self):
        self.merchant_id = (settings.PAYWAY_MERCHANT_ID or "").strip().strip("'\"")
        self.api_key = (settings.PAYWAY_API_KEY or "").strip().strip("'\"")
        self.base_url = (settings.PAYWAY_BASE_URL or "").strip().strip("'\"")
        self.return_url = (settings.PAYWAY_RETURN_URL or "").strip().strip("'\"")
        self.callback_url = (settings.PAYWAY_CALLBACK_URL or "").strip().strip("'\"")

    def validate_credentials(self) -> Dict[str, Any]:
        """
        Validate configured PayWay credentials to prevent Error Code 26 (Invalid Merchant Profile).
        Checks if merchant_id or api_key are missing or set to placeholder values.
        """
        merchant_id = (self.merchant_id or "").strip().strip("'\"")
        api_key = (self.api_key or "").strip().strip("'\"")
        
        placeholders = [
            "fake_key_123456",
            "your_payway_sandbox_api_key",
            "your_api_key_here",
            "dummy_key",
            "change_me",
            "placeholder"
        ]

        if not merchant_id:
            return {"is_valid": False, "reason": "PAYWAY_MERCHANT_ID is empty or not configured."}
        if not api_key:
            return {"is_valid": False, "reason": "PAYWAY_API_KEY is empty or not configured."}
        if any(p in api_key.lower() for p in placeholders):
            return {
                "is_valid": False,
                "reason": "PAYWAY_API_KEY is set to a default placeholder value. Valid ABA PayWay Sandbox credentials are required."
            }

        return {"is_valid": True, "reason": "Credentials configured."}

    def generate_tran_id(self) -> str:
        """
        Generate a unique, ABA PayWay compliant transaction ID.
        Format: PAY + YYYYMMDDHHMMSS + 6-char random uppercase alphanumeric string.
        Length: 23 characters (max 25).
        Contains ONLY alphanumeric characters [A-Z0-9]. No hyphens, underscores, or special chars.
        """
        now_str = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        rand_suffix = "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(6))
        return f"PAY{now_str}{rand_suffix}"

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
        tran_id = payment.tran_id or self.generate_tran_id()
        payment.tran_id = tran_id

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
        action_url = f"{self.base_url}/api/payment-gateway/v1/payments/purchase"

        logger.info(
            f"[PAYWAY] Creating payment | Environment: {getattr(settings, 'PAYWAY_ENVIRONMENT', 'sandbox')} | "
            f"Transaction ID: {tran_id} | Amount: {amount} | Currency: {currency} | Merchant: {self.merchant_id}"
        )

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
            "action_url": action_url,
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

        logger.info(f"[PAYWAY] Checking status for Transaction ID: {tran_id} at {api_url}")

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(api_url, data=payload, timeout=10.0)
                if response.status_code == 200:
                    res_json = response.json()
                    logger.info(f"[PAYWAY] Status check response for {tran_id}: status={res_json.get('status')}")
                    return res_json
                else:
                    logger.warning(f"[PAYWAY] Status check HTTP error {response.status_code} for {tran_id}")
                    return {"status": "error", "description": f"HTTP status {response.status_code}"}
            except Exception as e:
                logger.error(f"[PAYWAY] Exception checking status for {tran_id}: {str(e)}")
                return {"status": "error", "description": str(e)}


payway_service = PayWayService()


