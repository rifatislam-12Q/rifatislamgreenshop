import React from 'react';
import { Star, Plus, Check, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewProduct: (product: Product) => void;
  onQuickBuy?: (product: Product) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: string) => void;
  isInCart?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onViewProduct,
  onQuickBuy,
  isFavorite = false,
  onToggleFavorite,
  isInCart = false,
}) => {
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <article
      id={`product-card-${product.id}`}
      onClick={() => onViewProduct(product)}
      className="group relative flex flex-col bg-[#0e1914]/90 rounded-xl overflow-hidden border border-emerald-900/45 hover:border-emerald-500/50 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(16,185,129,0.24)] transition-all duration-200 cursor-pointer"
    >
      {/* Product Image Container */}
      <div className="relative w-full aspect-square overflow-hidden bg-[#08100c]">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
        />

        {/* Subtle bottom vignette for seamless blend into card */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0e1914]/70 to-transparent" />

        {/* Single clean discount tag if discounted */}
        {discountPercent > 0 && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold tabular-nums shadow-sm">
            -{discountPercent}%
          </span>
        )}

        {/* Favorite Heart Button */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product.id);
            }}
            title={isFavorite ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
            aria-label={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#09120d]/80 hover:bg-[#09120d] backdrop-blur-xs flex items-center justify-center transition-all active:scale-90 border border-white/15 cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavorite
                  ? 'fill-rose-500 text-rose-500'
                  : 'text-neutral-200 hover:text-rose-400'
              }`}
            />
          </button>
        )}

        {/* Low Stock Note */}
        {product.stock <= 5 && (
          <span className="absolute bottom-2 left-2 text-[10px] font-semibold text-amber-200 bg-amber-950/90 border border-amber-500/30 px-2 py-0.5 rounded">
            মাত্র {product.stock}টি বাকি
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 flex flex-col flex-1">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-1 text-[11px] text-neutral-400 mb-1">
          <span className="truncate">{product.vendor}</span>
          <span className="flex items-center gap-0.5 shrink-0 text-neutral-200 font-medium tabular-nums">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Title */}
        <h3
          title={product.title}
          className="text-xs sm:text-sm font-semibold text-neutral-100 group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug mb-2"
        >
          {product.title}
        </h3>

        {/* Price Row */}
        <div className="flex items-baseline gap-1.5 mt-auto pt-1">
          <span className="text-emerald-400 font-bold text-sm sm:text-base tabular-nums">
            ৳{product.price.toLocaleString()}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] text-neutral-500 line-through tabular-nums">
              ৳{product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Interactive Action Row */}
        <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-emerald-900/40">
          {onQuickBuy && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickBuy(product);
              }}
              className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.97] text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
            >
              কিনুন
            </button>
          )}
          <button
            id={`quick-add-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            title={isInCart ? 'কার্টে যোগ করা হয়েছে' : 'কার্টে যোগ করুন'}
            className={`p-1.5 rounded-lg border transition-all active:scale-90 cursor-pointer shrink-0 ${
              isInCart
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-[#09120d] hover:bg-emerald-950/80 border-emerald-900/60 hover:border-emerald-600/50 text-neutral-200'
            }`}
          >
            {isInCart ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </article>
  );
};
