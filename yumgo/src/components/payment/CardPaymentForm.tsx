import React, { useState } from 'react';
import { CreditCard, Lock, ShieldCheck, Check } from 'lucide-react';

interface CardPaymentFormProps {
  amountUsd: number;
  onSubmit: (cardDetails: { number: string; expiry: string; cvc: string; name: string }) => void;
  isLoading: boolean;
}

export const CardPaymentForm: React.FC<CardPaymentFormProps> = ({
  amountUsd,
  onSubmit,
  isLoading,
}) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');

  // Format Card Number (adds spaces every 4 digits)
  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  // Format Expiration MM/YY
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      setExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setExpiry(val);
    }
  };

  // Detect card brand
  const getCardBrand = () => {
    const raw = cardNumber.replace(/\s/g, '');
    if (raw.startsWith('4')) return 'Visa';
    if (raw.startsWith('51') || raw.startsWith('52') || raw.startsWith('55')) return 'Mastercard';
    if (raw.startsWith('34') || raw.startsWith('37')) return 'Amex';
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !expiry || !cvc || !name) return;
    onSubmit({ number: cardNumber, expiry, cvc, name });
  };

  const cardBrand = getCardBrand();

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div className="bg-gradient-to-r from-zinc-900 via-slate-800 to-zinc-900 text-white p-5 rounded-2xl shadow-lg border border-zinc-700 relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs tracking-widest uppercase text-zinc-400 font-mono">
            Secure Card Checkout
          </div>
          <div className="font-bold text-sm bg-white/10 px-2.5 py-1 rounded-full text-white">
            {cardBrand ? cardBrand : 'Debit / Credit'}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">
              Cardholder Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. ALEX MORGAN"
              value={name}
              onChange={(e) => setName(e.target.value.toUpperCase())}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-red-500 transition-colors"
            />
          </div>

          <div>
            <label className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">
              Card Number
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="4000 0000 0000 0000"
                value={cardNumber}
                onChange={handleCardChange}
                maxLength={19}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-zinc-500 outline-none focus:border-red-500 transition-colors"
              />
              <CreditCard size={16} className="absolute right-3.5 top-3 text-zinc-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">
                Expiry Date
              </label>
              <input
                type="text"
                required
                placeholder="MM/YY"
                value={expiry}
                onChange={handleExpiryChange}
                maxLength={5}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-zinc-500 outline-none focus:border-red-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">
                CVC / CVV
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="•••"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').substring(0, 4))}
                  maxLength={4}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-zinc-500 outline-none focus:border-red-500 transition-colors"
                />
                <Lock size={14} className="absolute right-3.5 top-3 text-zinc-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 px-1 pt-1">
        <span className="flex items-center space-x-1">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>PCI DSS Level 1 Compliant</span>
        </span>
        <span className="flex items-center space-x-1">
          <Check size={14} className="text-emerald-600" />
          <span>256-Bit SSL Encrypted</span>
        </span>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-[#B91C1C] hover:bg-[#991B1B] text-white py-3.5 px-4 min-h-[48px] rounded-xl font-bold text-xs sm:text-sm tracking-wide shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
      >
        {isLoading ? (
          <span>Processing Payment...</span>
        ) : (
          <span>Pay ${amountUsd.toFixed(2)} Securely</span>
        )}
      </button>
    </form>
  );
};
