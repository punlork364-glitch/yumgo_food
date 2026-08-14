import React, { useState } from 'react';
import { X, ShieldCheck, ArrowRight, Lock, CreditCard } from 'lucide-react';
import { CartItem, Order } from '../../types';
import { PaymentMethodOption, PaymentRecord } from '../../types/payment';
import { PAYMENT_METHODS, USD_TO_KHR_RATE } from '../../data/paymentMockData';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { apiPost } from '../../api/client';

interface CheckoutPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discountAmount: number;
  totalUsd: number;
  onPaymentCompleted: (newOrder: Order, newPaymentRecord: PaymentRecord) => void;
  customerAddress: string;
  orderId?: string; // added orderId prop
}

export const CheckoutPaymentModal: React.FC<CheckoutPaymentModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  deliveryFee,
  tax,
  discountAmount,
  totalUsd,
  onPaymentCompleted,
  customerAddress,
  orderId,
}) => {
  if (!isOpen) return null;

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodOption>(PAYMENT_METHODS[0]); // default KHQR
  const [currency, setCurrency] = useState<'USD' | 'KHR'>('USD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const serviceFee = 0.50;
  const finalTotalUsd = totalUsd + serviceFee;

  const handleProcessPayment = async () => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      // Map frontend payment method ID to PayWay options:
      // 'khqr' -> 'abapay_khqr'
      // 'aba_payway' -> 'abapay'
      // 'visa' / 'stripe' -> 'cards'
      // 'wechat' -> 'wechat'
      // 'alipay' -> 'alipay'
      let paymentOption = "";
      if (selectedMethod.id === 'khqr') paymentOption = "abapay_khqr";
      else if (selectedMethod.id === 'aba_payway') paymentOption = "abapay";
      else if (selectedMethod.id === 'visa' || selectedMethod.id === 'stripe') paymentOption = "cards";
      else if (selectedMethod.id === 'wechat') paymentOption = "wechat";
      else if (selectedMethod.id === 'alipay') paymentOption = "alipay";

      // Prepare request payload matching backend CheckoutInitiateRequest schema
      const payload = {
        order_type: "delivery",
        note: `Payment via storefront: ${selectedMethod.name}`,
        discount_cents: Math.round(discountAmount * 100),
        shipping_address: { address: customerAddress },
        items: cartItems.map(item => ({
          menu_item_id: item.foodId,
          quantity: item.quantity,
          options: item.selectedOptions ? { options: item.selectedOptions } : null
        })),
        payment_option: paymentOption
      };

      const response = await apiPost("/checkout/initiate", payload);
      const { checkout_url, form_payload } = response.data;

      // Create a hidden form dynamically and submit it (POST to ABA PayWay hosted gateway)
      const form = document.createElement("form");
      form.method = "POST";
      form.action = checkout_url;

      Object.entries(form_payload).forEach(([key, value]) => {
        if (key === "action_url") return; // action_url is used as form.action, not a hidden field
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      console.error("Payment initiation failed:", err);
      setErrorMessage(err.message || "Failed to contact payment gateway. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      {/* Backdrop click close */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-zinc-100 flex flex-col max-h-[90vh] z-10 animate-scale">
        {/* Header toolbar */}
        <div className="bg-[#111111] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#B91C1C] flex items-center justify-center text-white font-bold">
              <CreditCard size={16} />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">SECURE CHECKOUT</h3>
              {orderId && (
                <p className="text-[10px] text-zinc-400">Order Ref: #{orderId}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-left">
          {/* Order Summary box */}
          <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 space-y-2 text-xs">
            <div className="flex justify-between font-medium text-zinc-700">
              <span>Items Subtotal ({cartItems.length} items)</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between font-medium text-emerald-600">
                <span>Discount</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-zinc-700">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-medium text-zinc-700">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-medium text-zinc-700">
              <span>Service Fee</span>
              <span>${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-zinc-900 pt-2 border-t border-zinc-200">
              <span>Total Amount</span>
              <span className="text-[#B91C1C] text-base">${finalTotalUsd.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Select Payment Method
            </h4>
            <PaymentMethodSelector
              selectedMethod={selectedMethod.id}
              onSelectMethod={setSelectedMethod}
              currency={currency}
              onToggleCurrency={setCurrency}
            />
          </div>

          {/* Payment Form Area */}
          <div className="border-t border-zinc-100 pt-6 space-y-4">
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs">
                {errorMessage}
              </div>
            )}

            <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4 flex items-center space-x-3 text-xs text-zinc-600">
              <ShieldCheck className="text-[#B91C1C] shrink-0" size={24} />
              <div>
                <p className="font-bold text-zinc-800">Secure Online Checkout</p>
                <p>You will be redirected to the secure ABA PayWay portal to finalize your payment via {selectedMethod.name}.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProcessPayment}
              disabled={isProcessing}
              className="w-full bg-[#B91C1C] hover:bg-[#991B1B] disabled:bg-zinc-400 text-white py-3 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
                  <span>Contacting Gateway...</span>
                </>
              ) : (
                <>
                  <span>Pay with {selectedMethod.name}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Security badge footer */}
        <div className="bg-zinc-50 px-6 py-4 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400 shrink-0">
          <div className="flex items-center space-x-1">
            <Lock size={12} className="text-emerald-500" />
            <span>256-bit SSL Encryption Secured Connection</span>
          </div>
          <span className="font-semibold text-zinc-500">YumGo Safe Pay</span>
        </div>
      </div>
    </div>
  );
};
