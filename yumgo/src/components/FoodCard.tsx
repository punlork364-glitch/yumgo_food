import React from 'react';
import { Heart, Clock } from 'lucide-react';
import { FoodItem } from '../types';

interface FoodCardProps {
  item: FoodItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (item: FoodItem) => void;
  onSelectCard: (item: FoodItem) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onSelectCard,
}) => {
  return (
    <div
      onClick={() => onSelectCard(item)}
      className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-xl border border-zinc-100 flex flex-col justify-between transition-all duration-300 group cursor-pointer relative"
    >
      {/* Top Image & Favorite Heart Button */}
      <div className="relative pt-2 pb-4">
        {/* Heart Favorite Toggle Button - Min 44px touch area */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
          aria-label="Toggle Favorite"
          className="absolute top-0 right-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-400 hover:text-red-500 transition-colors z-10 cursor-pointer"
        >
          <Heart
            size={20}
            className={
              isFavorite
                ? 'fill-[#B91C1C] text-[#B91C1C] scale-110 transition-transform'
                : 'text-zinc-400 hover:text-zinc-600'
            }
          />
        </button>

        {/* Circular Food Plate Image */}
        <div className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 mx-auto relative rounded-full overflow-hidden shadow-md border-4 border-zinc-50 group-hover:scale-105 transition-transform duration-300">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between mt-2">
        <div>
          {/* Header row: Name & Prep Time */}
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <h3 className="font-display italic text-xl font-bold text-zinc-900 group-hover:text-[#B91C1C] transition-colors">
              {item.name}
            </h3>
            <span className="text-[11px] text-zinc-400 font-sans flex items-center whitespace-nowrap">
              <Clock size={12} className="mr-1 text-zinc-400" />
              {item.prepTime}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-zinc-500 leading-relaxed font-sans line-clamp-3 mb-4 min-h-[42px]">
            {item.description}
          </p>
        </div>

        {/* Bottom Bar: Price & Add to Cart button */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-50">
          <span className="text-[#B91C1C] font-extrabold text-base sm:text-lg">
            ${item.price.toFixed(2)}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(item);
            }}
            className="bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs px-4 py-2 min-h-[44px] rounded-xl font-semibold tracking-wide shadow-sm active:scale-95 transition-all cursor-pointer flex items-center space-x-1.5"
          >
            <span>add to cart</span>
            <span className="text-base font-bold">+</span>
          </button>
        </div>
      </div>
    </div>
  );
};
