import React from 'react';
import { CATEGORIES } from '../data/menuData';
import { CategoryId } from '../types';

interface CategoryTabsProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const activeLabel = CATEGORIES.find(c => c.id === activeCategory)?.label || 'Breakfast';

  return (
    <section className="text-center pt-8 sm:pt-12 pb-6 px-4">
      {/* Category Heading in uppercase bold red */}
      <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-wider text-[#A81B1E] uppercase mb-6 sm:mb-8 font-display italic">
        {activeLabel}
      </h1>

      {/* Pill Selector Container */}
      <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-4 max-w-3xl 3xl:max-w-4xl mx-auto">
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id as CategoryId)}
              className={`px-4 sm:px-6 py-2 min-h-[44px] text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center ${
                isActive
                  ? 'bg-[#B91C1C] text-white shadow-md scale-105'
                  : 'text-zinc-600 hover:text-zinc-900 bg-white sm:bg-transparent border border-zinc-200 sm:border-none hover:bg-zinc-200/60'
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>
    </section>
  );
};
