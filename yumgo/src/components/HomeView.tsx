import React from 'react';
import { ArrowRight, Star, ShieldCheck, Clock, Truck, ChefHat } from 'lucide-react';
import { FoodItem } from '../types';

interface HomeViewProps {
  onGoToMenu: () => void;
  onAddToCart: (item: FoodItem) => void;
  onSelectFood: (item: FoodItem) => void;
  menuItems: FoodItem[];
}

export const HomeView: React.FC<HomeViewProps> = ({
  onGoToMenu,
  onAddToCart,
  onSelectFood,
  menuItems,
}) => {
  const popularItems = menuItems.filter((i) => i.isPopular).slice(0, 4);

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {/* Hero Banner Section */}
      <section className="relative bg-[#111111] text-white overflow-hidden py-12 sm:py-20 lg:py-24 px-4 sm:px-8 rounded-2xl sm:rounded-3xl max-w-7xl 3xl:max-w-[1800px] mx-auto shadow-2xl mt-4 sm:mt-6">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#B91C1C_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-4 sm:space-y-6">
          <span className="inline-block bg-[#B91C1C]/20 border border-[#B91C1C]/40 text-[#B91C1C] text-[11px] sm:text-xs uppercase tracking-widest font-bold px-3.5 py-1.5 rounded-full">
            🔥 Freshly Baked Everyday
          </span>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Delightful Breakfast & Artisanal Bites
          </h1>
          <p className="text-zinc-400 text-xs sm:text-base max-w-xl mx-auto leading-relaxed">
            From warm fluffy pancakes to oven-fresh cinnamon rolls and cold-pressed juices, YumGo brings restaurant-grade breakfasts directly to your door.
          </p>
          <div className="flex items-center justify-center gap-4 pt-2 sm:pt-4">
            <button
              onClick={onGoToMenu}
              className="bg-[#B91C1C] hover:bg-[#991B1B] text-white px-6 sm:px-8 min-h-[48px] rounded-xl font-bold text-xs sm:text-sm tracking-wide shadow-lg transition-all active:scale-95 flex items-center space-x-2 cursor-pointer"
            >
              <span>Explore Breakfast Menu</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Highlights Grid */}
      <section className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-center">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-100 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-red-50 text-[#B91C1C] rounded-xl flex items-center justify-center mx-auto">
            <Clock size={24} />
          </div>
          <h3 className="font-bold text-base sm:text-lg text-zinc-900">Ultra Fast 15-Min Prep</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Our specialized kitchen prep ensures your hot breakfast arrives fresh and warm.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-100 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-red-50 text-[#B91C1C] rounded-xl flex items-center justify-center mx-auto">
            <ChefHat size={24} />
          </div>
          <h3 className="font-bold text-base sm:text-lg text-zinc-900">Master Bakers & Chefs</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Crafted daily using 100% organic flour, farm-fresh eggs, and artisanal butter.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-100 shadow-sm space-y-3">
          <div className="w-12 h-12 bg-red-50 text-[#B91C1C] rounded-xl flex items-center justify-center mx-auto">
            <Truck size={24} />
          </div>
          <h3 className="font-bold text-base sm:text-lg text-zinc-900">Eco-Friendly Delivery</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Delivered in 100% biodegradable insulated packaging to maintain crisp texture.
          </p>
        </div>
      </section>

      {/* Popular Today Section */}
      <section className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <h2 className="font-display italic text-xl sm:text-3xl font-bold text-zinc-900">
              Customer Favorites
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Top rated breakfast and brunch items ordered this week
            </p>
          </div>
          <button
            onClick={onGoToMenu}
            className="text-xs font-bold text-[#B91C1C] hover:text-[#991B1B] min-h-[44px] px-2 flex items-center space-x-1 cursor-pointer"
          >
            <span>View Full Menu</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 3xl:grid-cols-5 gap-6">
          {popularItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectFood(item)}
              className="bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer flex flex-col justify-between"
            >
              <div className="w-32 h-32 mx-auto rounded-full overflow-hidden shadow-md mb-4 border-2 border-zinc-50 group-hover:scale-105 transition-transform">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display italic font-bold text-lg text-zinc-900">
                    {item.name}
                  </h3>
                  <div className="flex items-center text-amber-500 text-xs font-bold">
                    <Star size={12} className="fill-amber-400 mr-0.5" />
                    4.9
                  </div>
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-4">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-50">
                <span className="font-extrabold text-[#B91C1C] text-base">
                  ${item.price.toFixed(2)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(item);
                  }}
                  className="bg-[#B91C1C] text-white text-xs px-3.5 py-2 min-h-[40px] rounded-xl font-semibold hover:bg-[#991B1B] transition-colors flex items-center space-x-1"
                >
                  <span>+ Add</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
