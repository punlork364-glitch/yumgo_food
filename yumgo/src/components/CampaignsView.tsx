import React, { useState } from 'react';
import { Tag, Copy, Check, Gift, Sparkles } from 'lucide-react';

export const CampaignsView: React.FC = () => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const deals = [
    {
      code: 'YUM20',
      title: '20% Off Your First Breakfast Order',
      desc: 'Valid on any breakfast item including pancakes, bagels, and cinnamon rolls.',
      badge: 'POPULAR',
      minSpend: '$10.00',
    },
    {
      code: 'FREESHIP',
      title: 'Free Delivery on Orders Over $15',
      desc: 'Get instant free express delivery straight to your home or office.',
      badge: 'EVERYDAY',
      minSpend: '$15.00',
    },
    {
      code: 'COFFEELOVER',
      title: 'Buy Any Meal, Get 50% Off Coffee',
      desc: 'Pair your breakfast crepe or omelet with a half-price artisan cappuccino.',
      badge: 'MORNING SPECIAL',
      minSpend: '$8.00',
    },
  ];

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#A81B1E] tracking-wider uppercase font-display italic">
          CAMPAIGNS & OFFERS
        </h1>
        <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
          Unlock exclusive promo codes and daily breakfast discounts. Apply these codes at checkout for instant savings!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {deals.map((deal) => (
          <div
            key={deal.code}
            className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between space-y-6 relative overflow-hidden"
          >
            <div className="space-y-3">
              <span className="inline-block bg-red-50 text-[#B91C1C] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-red-100">
                {deal.badge}
              </span>
              <h3 className="font-bold text-lg sm:text-xl text-zinc-900 leading-snug">
                {deal.title}
              </h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {deal.desc}
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded-2xl border border-dashed border-zinc-300 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 block">
                  Promo Code
                </span>
                <span className="font-mono text-base font-extrabold text-[#B91C1C]">
                  {deal.code}
                </span>
              </div>

              <button
                onClick={() => copyToClipboard(deal.code)}
                className="bg-zinc-900 hover:bg-zinc-800 text-white text-xs px-4 min-h-[44px] rounded-xl font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                {copiedCode === deal.code ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
