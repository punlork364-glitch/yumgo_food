import React, { useState } from 'react';
import { PAYMENT_METHODS } from '../../data/paymentMockData';
import { PaymentMethodId, PaymentMethodOption } from '../../types/payment';
import { QrCode, CreditCard, Building2, Wallet, Coins, Smartphone, Zap, DollarSign, Globe, CheckCircle2 } from 'lucide-react';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethodId;
  onSelectMethod: (method: PaymentMethodOption) => void;
  currency: 'USD' | 'KHR';
  onToggleCurrency: (curr: 'USD' | 'KHR') => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
  currency,
  onToggleCurrency,
}) => {
  const [activeTab, setActiveTab] = useState<'cambodia' | 'international'>('cambodia');

  const cambodiaMethods = PAYMENT_METHODS.filter((m) => m.category === 'cambodia');
  const intlMethods = PAYMENT_METHODS.filter((m) => m.category === 'international');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'QrCode': return <QrCode size={18} />;
      case 'CreditCard': return <CreditCard size={18} />;
      case 'Building2': return <Building2 size={18} />;
      case 'Wallet': return <Wallet size={18} />;
      case 'Coins': return <Coins size={18} />;
      case 'Smartphone': return <Smartphone size={18} />;
      case 'Zap': return <Zap size={18} />;
      case 'DollarSign': return <DollarSign size={18} />;
      case 'Globe': return <Globe size={18} />;
      default: return <CreditCard size={18} />;
    }
  };

  const activeMethods = activeTab === 'cambodia' ? cambodiaMethods : intlMethods;

  return (
    <div className="space-y-4">
      {/* Top Header Controls: Currency Selector & Category Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div className="flex bg-zinc-100 p-1 rounded-xl flex-1">
          <button
            type="button"
            onClick={() => setActiveTab('cambodia')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'cambodia'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            🇰🇭 Cambodia Payments
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('international')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'international'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            🌐 International Cards
          </button>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center justify-center bg-zinc-100 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => onToggleCurrency('USD')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              currency === 'USD'
                ? 'bg-[#B91C1C] text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            USD ($)
          </button>
          <button
            type="button"
            onClick={() => onToggleCurrency('KHR')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              currency === 'KHR'
                ? 'bg-[#B91C1C] text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            KHR (៛)
          </button>
        </div>
      </div>

      {/* Methods List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {activeMethods.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative flex items-start space-x-3 ${
                isSelected
                  ? 'border-[#B91C1C] bg-red-50/40 shadow-sm ring-1 ring-[#B91C1C]'
                  : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl ${method.logoBg} text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5`}>
                {getIcon(method.iconName)}
              </div>

              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center space-x-1.5">
                  <h4 className="text-xs font-bold text-zinc-900 truncate">
                    {method.name}
                  </h4>
                </div>
                <p className="text-[10px] text-zinc-500 line-clamp-1 mt-0.5">
                  {method.description}
                </p>
                <div className="flex items-center space-x-2 mt-1.5">
                  <span className="text-[9px] font-semibold bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded">
                    Fee: {method.feePercent === 0 ? '0% Free' : `${method.feePercent}%`}
                  </span>
                  {method.supportsKhr && (
                    <span className="text-[9px] font-semibold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                      ៛ KHR
                    </span>
                  )}
                  {method.supportsUsd && (
                    <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                      $ USD
                    </span>
                  )}
                </div>
              </div>

              {isSelected && (
                <CheckCircle2 size={16} className="text-[#B91C1C] absolute top-3 right-3" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
