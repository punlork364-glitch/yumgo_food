import React from 'react';
import { Utensils, Truck, Calendar, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';

export const ServicesView: React.FC = () => {
  const services = [
    {
      icon: <Utensils size={28} />,
      title: 'Table Reservation',
      desc: 'Reserve a cozy table for family breakfasts, weekend brunches, or executive morning meetings with customizable seating.',
    },
    {
      icon: <Truck size={28} />,
      title: 'Express Doorstep Delivery',
      desc: 'Guaranteed hot food delivery within 30 minutes in temperature-controlled thermal containers.',
    },
    {
      icon: <Calendar size={28} />,
      title: 'Event & Corporate Catering',
      desc: 'Custom breakfast buffets, croissant towers, and artisan coffee stations for events from 10 to 500 guests.',
    },
    {
      icon: <Sparkles size={28} />,
      title: 'Subscription Breakfast Boxes',
      desc: 'Schedule automated daily or weekly fresh bakery and juice boxes delivered right to your porch.',
    },
    {
      icon: <ShieldCheck size={28} />,
      title: '100% Quality & Fresh Guarantee',
      desc: 'If any dish does not meet your high standards, we immediately replace or refund it—no questions asked.',
    },
    {
      icon: <HeartHandshake size={28} />,
      title: 'Dietary & Allergen Friendly',
      desc: 'Dedicated gluten-free, vegan, nut-free, and keto preparation surfaces to ensure complete dietary safety.',
    },
  ];

  return (
    <div className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#A81B1E] tracking-wider uppercase font-display italic">
          OUR SERVICES
        </h1>
        <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed">
          From casual morning coffee to full-scale corporate breakfast catering, YumGo delivers excellence at every step.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {services.map((svc, idx) => (
          <div
            key={idx}
            className="bg-white p-6 sm:p-8 rounded-3xl border border-zinc-100 shadow-sm hover:shadow-xl transition-all space-y-4 group"
          >
            <div className="w-14 h-14 bg-red-50 text-[#B91C1C] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              {svc.icon}
            </div>
            <h3 className="font-bold text-lg sm:text-xl text-zinc-900">{svc.title}</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">{svc.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
