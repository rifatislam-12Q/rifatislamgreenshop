import React from 'react';
import { Heart, ArrowUpDown } from 'lucide-react';
import { SortOption, QuickFilter } from '../types';

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  favoriteCount?: number;
  sortBy?: SortOption;
  onSortChange?: (sort: SortOption) => void;
  quickFilter?: QuickFilter;
  onQuickFilterChange?: (filter: QuickFilter) => void;
  totalResults?: number;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  favoriteCount = 0,
  sortBy = 'featured',
  onSortChange,
  quickFilter = 'all',
  onQuickFilterChange,
  totalResults,
}) => {
  return (
    <section className="mb-5 space-y-3">
      {/* Row 1: Section Title & Categories */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-white tracking-tight">
          ক্যাটাগরি অনুযায়ী খুঁজুন
        </h2>
        {typeof totalResults === 'number' && (
          <span className="text-xs text-emerald-300/80 tabular-nums whitespace-nowrap">
            মোট {totalResults}টি পণ্য
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              id={`category-chip-${category.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => onSelectCategory(category)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer border active:scale-95 ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-[0_6px_18px_-6px_rgba(16,185,129,0.5)]'
                  : 'bg-[#0e1914]/90 text-neutral-300 hover:text-white hover:bg-emerald-950/70 hover:border-emerald-600/50 hover:-translate-y-0.5 border-emerald-900/50'
              }`}
            >
              {category}
            </button>
          );
        })}

        {/* Wishlist / Favorites Filter Button */}
        {favoriteCount > 0 && (
          <button
            onClick={() => onSelectCategory('Wishlist')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer border active:scale-95 ${
              selectedCategory === 'Wishlist'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-[#0e1914]/90 text-rose-300 hover:bg-rose-950/50 hover:border-rose-500/40 hover:-translate-y-0.5 border-emerald-900/50'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                selectedCategory === 'Wishlist' ? 'fill-white text-white' : 'fill-rose-400 text-rose-400'
              }`}
            />
            <span>পছন্দের তালিকা ({favoriteCount})</span>
          </button>
        )}
      </div>

      {/* Row 2: Quick Filters & Sort Toolbar */}
      {(onQuickFilterChange || onSortChange) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-emerald-900/50">
          {onQuickFilterChange && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {(
                [
                  { id: 'all', label: 'সব পণ্য' },
                  { id: 'organic', label: '১০০% অর্গানিক' },
                  { id: 'handmade', label: 'হ্যান্ডমেড' },
                  { id: 'under-500', label: '৳৫০০-এর নিচে' },
                ] as { id: QuickFilter; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onQuickFilterChange(item.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    quickFilter === item.id
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-neutral-400 hover:text-white hover:bg-emerald-950/60 border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {onSortChange && (
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <label
                htmlFor="product-sort-select"
                className="text-xs text-neutral-400 flex items-center gap-1 whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
                <span>সাজান:</span>
              </label>
              <select
                id="product-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="px-3 py-1.5 bg-[#0e1914] border border-emerald-900/60 hover:border-emerald-600/60 rounded-lg text-xs font-medium text-neutral-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="featured" className="bg-[#0d1813]">জনপ্রিয় (Featured)</option>
                <option value="price-asc" className="bg-[#0d1813]">দাম: কম থেকে বেশি</option>
                <option value="price-desc" className="bg-[#0d1813]">দাম: বেশি থেকে কম</option>
                <option value="rating" className="bg-[#0d1813]">সেরা রেটিং (Top Rated)</option>
                <option value="newest" className="bg-[#0d1813]">নতুন সংযোজন</option>
              </select>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
