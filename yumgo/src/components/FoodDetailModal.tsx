import React, { useState } from 'react';
import { X, Clock, Plus, Minus, Check, Flame } from 'lucide-react';
import { FoodItem } from '../types';

interface FoodDetailModalProps {
  item: FoodItem | null;
  onClose: () => void;
  onAddToCartWithOptions: (
    item: FoodItem,
    quantity: number,
    selectedOptions: string[],
    instructions: string
  ) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  item,
  onClose,
  onAddToCartWithOptions,
}) => {
  if (!item) return null;

  const [quantity, setQuantity] = useState(1);
  const [selectedOptionNames, setSelectedOptionNames] = useState<string[]>([]);
  const [instructions, setInstructions] = useState('');

  const toggleOption = (optName: string) => {
    if (selectedOptionNames.includes(optName)) {
      setSelectedOptionNames(selectedOptionNames.filter((n) => n !== optName));
    } else {
      setSelectedOptionNames([...selectedOptionNames, optName]);
    }
  };

  // Calculate extra cost
  const optionsExtra = (item.options || [])
    .filter((o) => selectedOptionNames.includes(o.name))
    .reduce((sum, o) => sum + o.price, 0);

  const unitPrice = item.price + optionsExtra;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    onAddToCartWithOptions(item, quantity, selectedOptionNames, instructions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-100 relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Hero Plate Header */}
        <div className="bg-gradient-to-b from-zinc-100 to-white pt-8 pb-4 px-6 text-center relative">
          <div className="w-40 h-40 mx-auto rounded-full overflow-hidden shadow-lg border-4 border-white mb-3">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <h2 className="font-display italic text-3xl font-bold text-zinc-900">
            {item.name}
          </h2>

          <div className="flex items-center justify-center gap-4 text-xs text-zinc-500 mt-2 font-sans">
            <span className="flex items-center">
              <Clock size={14} className="mr-1 text-[#B91C1C]" />
              {item.prepTime}
            </span>
            {item.calories && (
              <span className="flex items-center">
                <Flame size={14} className="mr-1 text-orange-500" />
                {item.calories} kcal
              </span>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          <p className="text-sm text-zinc-600 leading-relaxed">
            {item.description}
          </p>

          {/* Dietary tags */}
          {item.dietary && item.dietary.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.dietary.map((tag) => (
                <span
                  key={tag}
                  className="bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-emerald-200"
                >
                  ✓ {tag}
                </span>
              ))}
            </div>
          )}

          {/* Options / Extras */}
          {item.options && item.options.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Customize Your Order
              </h4>
              <div className="space-y-1.5">
                {item.options.map((opt) => {
                  const isChecked = selectedOptionNames.includes(opt.name);
                  return (
                    <label
                      key={opt.name}
                      onClick={() => toggleOption(opt.name)}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        isChecked
                          ? 'border-[#B91C1C] bg-red-50/40 text-zinc-900'
                          : 'border-zinc-200 hover:border-zinc-300 text-zinc-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                            isChecked
                              ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                              : 'border-zinc-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check size={13} strokeWidth={3} />}
                        </div>
                        <span className="text-xs font-medium">{opt.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#B91C1C]">
                        +${opt.price.toFixed(2)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Special Instructions
            </h4>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Extra crispy, sauce on the side..."
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#B91C1C] focus:border-transparent text-zinc-800"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between gap-4">
          {/* Quantity Selector */}
          <div className="flex items-center border border-zinc-300 rounded-xl bg-white p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-bold text-zinc-800">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Add Button */}
          <button
            onClick={handleAdd}
            className="flex-1 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold py-3 px-5 rounded-xl text-sm shadow-md transition-all active:scale-98 flex items-center justify-between cursor-pointer"
          >
            <span>Add to Order</span>
            <span className="font-extrabold text-base">${totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
