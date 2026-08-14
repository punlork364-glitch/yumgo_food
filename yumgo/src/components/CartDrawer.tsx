import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, CheckCircle2 } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartId: string, newQty: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: Order) => void;
  onOpenPaymentGateway: (details: { subtotal: number; deliveryFee: number; tax: number; discountAmount: number; total: number; address: string }) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onOpenPaymentGateway,
}) => {
  if (!isOpen) return null;

  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [address, setAddress] = useState('124 Fresh Street, Gourmet City');
  const [notes, setNotes] = useState('');

  const rawSubtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const discountAmount = (rawSubtotal * discountPercent) / 100;
  const subtotal = Math.max(0, rawSubtotal - discountAmount);
  const deliveryFee = rawSubtotal > 0 ? 1.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'YUM20' || promoCode.trim().toUpperCase() === 'SAVE20') {
      setDiscountPercent(20);
      setPromoMessage('20% Discount applied!');
    } else if (promoCode.trim().toUpperCase() === 'FREESHIP') {
      setDiscountPercent(10);
      setPromoMessage('Free Shipping offer applied (10% off)!');
    } else {
      setPromoMessage('Invalid code. Try YUM20');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const newOrder: Order = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: [...cartItems],
      subtotal,
      deliveryFee,
      tax,
      total,
      status: 'Received',
      address,
    };

    onPlaceOrder(newOrder);
    onClearCart();
    setIsCheckoutStep(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
      {/* Backdrop click close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-slide-left">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-[#111111] text-white">
          <div className="flex items-center space-x-2">
            <ShoppingBag size={20} className="text-[#B91C1C]" />
            <h2 className="font-bold text-base tracking-wide uppercase">
              {isCheckoutStep ? 'Checkout' : `Your Cart (${cartItems.length})`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {!isCheckoutStep ? (
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-zinc-100">
              {cartItems.length === 0 ? (
                <div className="text-center py-16 text-zinc-400 space-y-3">
                  <ShoppingBag size={48} className="mx-auto text-zinc-300 stroke-[1.5]" />
                  <p className="text-sm font-medium">Your cart is currently empty.</p>
                  <p className="text-xs text-zinc-400">Add delicious pancakes, bagels, or coffee to get started!</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="pt-4 first:pt-0 flex items-center justify-between gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full object-cover border-2 border-zinc-100 shadow-sm shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="font-display italic font-bold text-base text-zinc-900 truncate">
                        {item.name}
                      </h4>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <p className="text-[11px] text-zinc-500 truncate">
                          + {item.selectedOptions.join(', ')}
                        </p>
                      )}
                      <p className="text-xs font-semibold text-[#B91C1C] mt-0.5">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    {/* Quantity controls & Delete */}
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50 p-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-white rounded transition-colors cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-zinc-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-zinc-600 hover:bg-white rounded transition-colors cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-zinc-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Calculation & Checkout button */}
            {cartItems.length > 0 && (
              <div className="p-6 bg-zinc-50 border-t border-zinc-200 space-y-4">
                {/* Promo Code Input */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="Promo Code (YUM20)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-[#B91C1C] uppercase"
                    />
                  </div>
                  <button
                    onClick={applyPromo}
                    className="bg-zinc-800 hover:bg-zinc-900 text-white text-xs px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <p className="text-[11px] text-emerald-600 font-medium flex items-center">
                    <CheckCircle2 size={12} className="mr-1" /> {promoMessage}
                  </p>
                )}

                {/* Bill Breakdown */}
                <div className="space-y-1 text-xs text-zinc-600 pt-1">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${rawSubtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount (20%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Est. Tax (8%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-zinc-900 pt-2 border-t border-zinc-200">
                    <span>Total Amount</span>
                    <span className="text-[#B91C1C] text-base">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onOpenPaymentGateway({
                      subtotal,
                      deliveryFee,
                      tax,
                      discountAmount,
                      total,
                      address,
                    });
                  }}
                  className="w-full bg-[#B91C1C] hover:bg-[#991B1B] text-white py-3 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>Proceed to Payment Gateway</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Checkout Step Form */
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col justify-between p-6">
            <div className="space-y-5 overflow-y-auto">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Delivery Address
                </h3>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-[#B91C1C] outline-none"
                />
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Payment Method
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="border-2 border-[#B91C1C] bg-red-50/50 p-3 rounded-xl font-medium text-zinc-900 flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="pay" defaultChecked />
                    <span>Credit / Debit Card</span>
                  </label>
                  <label className="border border-zinc-200 p-3 rounded-xl font-medium text-zinc-600 flex items-center space-x-2 cursor-pointer hover:border-zinc-300">
                    <input type="radio" name="pay" />
                    <span>Cash on Delivery</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Order Note / Gate Code
                </h3>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ring doorbell or leave at front door..."
                  className="w-full text-xs p-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-[#B91C1C] outline-none"
                />
              </div>

              {/* Order Summary box */}
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2 text-xs">
                <div className="flex justify-between font-medium text-zinc-700">
                  <span>Items Total ({cartItems.length}):</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium text-zinc-700">
                  <span>Delivery & Tax:</span>
                  <span>${(deliveryFee + tax).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-zinc-900 pt-2 border-t border-zinc-200">
                  <span>Final Total:</span>
                  <span className="text-[#B91C1C]">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <button
                type="submit"
                className="w-full bg-[#B91C1C] hover:bg-[#991B1B] text-white py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-98 cursor-pointer"
              >
                Place Order (${total.toFixed(2)})
              </button>
              <button
                type="button"
                onClick={() => setIsCheckoutStep(false)}
                className="w-full text-xs text-zinc-500 hover:text-zinc-800 py-2 cursor-pointer text-center"
              >
                ← Back to Cart
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
