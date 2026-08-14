import React, { useState } from 'react';
import { Search, X, Clock } from 'lucide-react';
import { FoodItem } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFood: (item: FoodItem) => void;
  onAddToCart: (item: FoodItem) => void;
  menuItems: FoodItem[];
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectFood,
  onAddToCart,
  menuItems,
}) => {
  if (!isOpen) return null;

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDietary, setFilterDietary] = useState<string | null>(null);

  const filteredItems = menuItems.filter((item) => {
    const matchesQuery =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDietary = filterDietary
      ? item.dietary?.includes(filterDietary)
      : true;

    return matchesQuery && matchesDietary;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-zinc-100 flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-zinc-100 flex items-center gap-3">
          <Search size={22} className="text-[#B91C1C] ml-2 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search pancakes, bagels, coffee, omelet..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-base font-medium text-zinc-800 placeholder-zinc-400 outline-none"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-xs text-zinc-400 hover:text-zinc-600 px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Dietary Filter Pills */}
        <div className="px-6 py-2.5 bg-zinc-50 border-b border-zinc-100 flex items-center space-x-2 text-xs overflow-x-auto">
          <span className="text-zinc-400 font-medium mr-1">Filter:</span>
          {['Vegetarian', 'Gluten-Free', 'Keto', 'Vegan'].map((tag) => (
            <button
              key={tag}
              onClick={() => setFilterDietary(filterDietary === tag ? null : tag)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                filterDietary === tag
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="p-6 overflow-y-auto space-y-3">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-zinc-400">
              <p className="text-sm">No items found matching "{searchTerm}".</p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectFood(item);
                  onClose();
                }}
                className="flex items-center justify-between p-3 rounded-2xl hover:bg-zinc-50 border border-transparent hover:border-zinc-100 transition-all cursor-pointer group"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                  <div>
                    <h4 className="font-display italic font-bold text-base text-zinc-900 group-hover:text-[#B91C1C] transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-xs text-zinc-500 line-clamp-1 max-w-sm">
                      {item.description}
                    </p>
                    <span className="text-[10px] text-zinc-400 flex items-center mt-0.5">
                      <Clock size={10} className="mr-1" /> {item.prepTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-sm font-extrabold text-[#B91C1C]">
                    ${item.price.toFixed(2)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(item);
                    }}
                    className="bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-xs transition-colors cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
