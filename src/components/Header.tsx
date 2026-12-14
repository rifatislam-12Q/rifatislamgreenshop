import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingBag,
  ShoppingCart,
  Bell,
  Menu,
  User,
  LogOut,
  X,
  Plus,
  ArrowLeft,
} from 'lucide-react';
import { SidebarTab, CurrentUser, Product } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth?: () => void;
  currentUser?: CurrentUser | null;
  onLogout?: () => void;
  onOpenChat?: () => void;
  onToggleMobileSidebar: () => void;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  unreadNotificationCount?: number;
  products?: Product[];
  onViewProduct?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenAuth,
  currentUser = null,
  onLogout,
  onToggleMobileSidebar,
  activeTab,
  onSelectTab,
  unreadNotificationCount = 0,
  products = [],
  onViewProduct,
  onAddToCart,
}) => {
  const isNotificationActive = activeTab === 'notifications';

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches = useMemo(() => {
    if (!searchQuery.trim() || !products.length) return [];
    const q = searchQuery.toLowerCase().trim();
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.vendor.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, products]);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-3 sm:px-5 md:px-6 h-14 sm:h-16 bg-[#0a140f]/90 backdrop-blur-md border-b border-emerald-900/50 text-neutral-100">
      {/* Left: Mobile Sidebar Toggle & Brand Wordmark */}
      <div
        className={`items-center gap-2 shrink-0 ${
          isSearchFocused ? 'hidden sm:flex' : 'flex'
        }`}
      >
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={onToggleMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-neutral-300 hover:text-white hover:bg-emerald-950/70 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {!isSearchFocused && (
          <a
            href="#"
            id="brand-logo-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('home');
            }}
            className="flex items-center select-none shrink-0 group"
          >
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap transition-opacity group-hover:opacity-90">
              Green<span className="text-emerald-400">Shop</span>
            </span>
          </a>
        )}
      </div>

      {/* Center: Expandable Search Bar */}
      <div
        className={`flex-1 min-w-[90px] relative transition-all duration-200 ${
          isSearchFocused
            ? 'max-w-2xl mx-1 sm:mx-3 md:mx-4'
            : 'max-w-xl mx-2 sm:mx-4 md:mx-8'
        }`}
        ref={searchContainerRef}
      >
        <div className="relative flex items-center">
          {isSearchFocused && (
            <button
              type="button"
              onClick={() => setIsSearchFocused(false)}
              aria-label="Close search focus"
              title="পিছনে যান"
              className="mr-2 p-2 rounded-lg bg-[#112019] hover:bg-emerald-900/70 text-emerald-200 border border-emerald-800/50 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div className="relative flex-1 flex items-center">
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsSearchFocused(false);
                  (e.target as HTMLInputElement).blur();
                }
              }}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setIsSearchFocused(true);
              }}
              placeholder="পণ্য খুঁজুন (চা, মধু, মাটির পাত্র)..."
              className={`w-full h-9 sm:h-10 pl-3.5 sm:pl-4 ${
                searchQuery ? 'pr-16' : 'pr-10'
              } text-xs sm:text-sm bg-[#0f1c16] text-neutral-100 placeholder-neutral-400 rounded-lg border border-emerald-900/60 hover:border-emerald-700/70 focus:bg-[#0b1510] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`}
            />

            <div className="absolute right-2 flex items-center gap-0.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    setIsSearchFocused(false);
                  }}
                  className="p-1.5 text-neutral-400 hover:text-white rounded-md hover:bg-emerald-950/70 transition-colors cursor-pointer"
                  title="সার্চ ক্লিয়ার করুন"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                id="global-search-btn"
                aria-label="Search"
                className="p-1.5 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Search Preview Dropdown */}
        {isSearchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#0d1914] border border-emerald-800/60 rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="px-3.5 py-2 bg-[#09120e] border-b border-emerald-900/50 flex items-center justify-between text-xs text-neutral-400">
              <span className="font-semibold text-emerald-300">
                সার্চ ফলাফল ({searchMatches.length})
              </span>
              <span className="truncate max-w-[160px]">"{searchQuery}"</span>
            </div>

            {searchMatches.length > 0 ? (
              <div className="divide-y divide-emerald-950/80 max-h-72 overflow-y-auto">
                {searchMatches.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => {
                      onViewProduct?.(prod);
                      setIsSearchFocused(false);
                    }}
                    className="p-2.5 flex items-center justify-between gap-3 hover:bg-emerald-950/50 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-emerald-900/60 shrink-0 bg-neutral-900"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-semibold text-neutral-100 group-hover:text-emerald-400 transition-colors truncate">
                          {prod.title}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                          <span className="text-emerald-400 font-bold tabular-nums">
                            ৳{prod.price}
                          </span>
                          <span>·</span>
                          <span className="truncate">{prod.category}</span>
                        </div>
                      </div>
                    </div>

                    {onAddToCart && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(prod);
                        }}
                        className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 transition-colors shrink-0 cursor-pointer"
                        title="কার্টে যোগ করুন"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-neutral-400">
                "{searchQuery}" দিয়ে কোনো প্রোডাক্ট খুঁজে পাওয়া যায়নি।
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls: Sign Up / Profile, Notifications & Cart */}
      <div
        className={`items-center gap-1.5 sm:gap-2.5 shrink-0 ${
          isSearchFocused ? 'hidden sm:flex' : 'flex'
        }`}
      >
        {!currentUser?.isLoggedIn ? (
          <button
            id="header-signup-btn"
            onClick={onOpenAuth}
            title="গ্রিনশপে সাইন আপ বা লগইন করুন"
            className="px-3 sm:px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            Sign Up
          </button>
        ) : (
          <div className="relative shrink-0" ref={userMenuRef}>
            <button
              id="header-user-profile-btn"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-[#0f1c16] hover:bg-emerald-950/80 border border-emerald-900/60 hover:border-emerald-600/50 text-neutral-100 transition-all cursor-pointer"
              title={`লগইন আছেন: ${currentUser.name}`}
            >
              <img
                src={
                  currentUser.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80'
                }
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-emerald-500/40"
              />
              <span className="text-xs font-semibold text-neutral-100 max-w-[80px] sm:max-w-[120px] truncate">
                {currentUser.name}
              </span>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-[#0d1914] border border-emerald-800/60 rounded-xl p-1.5 shadow-2xl z-50">
                <div className="p-2.5 border-b border-emerald-900/50 mb-1">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        currentUser.avatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80'
                      }
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-emerald-500/40"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-white truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {currentUser.phoneOrEmail}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectTab('profile');
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-neutral-200 hover:text-white hover:bg-emerald-950/60 rounded-lg transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-emerald-400" />
                  <span>আমার প্রোফাইল দেখুন</span>
                </button>

                <button
                  onClick={() => {
                    onSelectTab('tracking');
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-neutral-200 hover:text-white hover:bg-emerald-950/60 rounded-lg transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-emerald-400" />
                  <span>আমার অর্ডারসমূহ</span>
                </button>

                <div className="border-t border-emerald-900/50 my-1" />

                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onLogout?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>লগআউট করুন</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Notification Icon Button */}
        <button
          id="header-notification-btn"
          onClick={() => onSelectTab('notifications')}
          title="বিজ্ঞপ্তি (Notifications)"
          aria-label={`Notifications, ${unreadNotificationCount} unread`}
          className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg transition-all active:scale-95 cursor-pointer border ${
            isNotificationActive
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
              : 'bg-[#0f1c16] hover:bg-emerald-950/80 text-neutral-300 hover:text-white border-emerald-900/60 hover:border-emerald-700/60'
          }`}
        >
          <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />

          {unreadNotificationCount > 0 && (
            <span
              id="header-notification-badge"
              className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#0a140f] tabular-nums"
            >
              {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
            </span>
          )}
        </button>

        {/* Cart Button */}
        <button
          id="header-cart-floating-btn"
          onClick={onOpenCart}
          title="শপ কার্ট (Shopping Cart)"
          aria-label={`View shop cart, ${cartCount} items`}
          className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0f1c16] hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-700/50 hover:border-emerald-500 active:scale-95 transition-all cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />

          {cartCount > 0 && (
            <span
              id="cart-badge-count"
              className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-emerald-500 text-neutral-950 text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-[#0a140f] tabular-nums"
            >
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
