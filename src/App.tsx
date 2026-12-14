import React, { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { CategoryChips } from './components/CategoryChips';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { ChatModal } from './components/ChatModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AuthModal } from './components/AuthModal';
import { QuickMenuModal } from './components/QuickMenuModal';
import { LiveBazarView } from './components/views/LiveBazarView';
import { TrackingView } from './components/views/TrackingView';
import { DashboardView } from './components/views/DashboardView';
import { LocalMarketView } from './components/views/LocalMarketView';
import { ProfileView } from './components/views/ProfileView';
import { NotificationsView } from './components/views/NotificationsView';
import { ChatView } from './components/views/ChatView';
import { ProductReelsView } from './components/views/ProductReelsView';
import { AdBoard } from './components/AdBoard';
import { TrustBanner } from './components/TrustBanner';
import { INITIAL_PRODUCTS } from './data/products';
import { INITIAL_NOTIFICATIONS } from './data/notifications';
import { Product, CartItem, SidebarTab, AppNotification, CurrentUser, SortOption, QuickFilter } from './types';
import { MessageSquare, Phone, Mail, MapPin } from 'lucide-react';

export default function App() {
  // State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<SidebarTab>('home');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // Subtle interactive ambient pointer glow on the black-green background
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  // Initial cart with 3 items
  const [cart, setCart] = useState<CartItem[]>([
    { product: INITIAL_PRODUCTS[0], quantity: 1 },
    { product: INITIAL_PRODUCTS[1], quantity: 1 },
    { product: INITIAL_PRODUCTS[2], quantity: 1 },
  ]);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState<boolean>(false);
  const [quickMenuSection, setQuickMenuSection] = useState<'settings' | 'report' | 'customer_service'>('settings');
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [selectedProductForChat, setSelectedProductForChat] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // User Authentication State (Persisted in localStorage)
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    try {
      const saved = localStorage.getItem('greenshop_current_user');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const handleLoginSuccess = (user: CurrentUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('greenshop_current_user', JSON.stringify(user));
    } catch {
      // fallback
    }
    triggerToast(`স্বাগতম, ${user.name}! আপনার প্রোফাইল তৈরি হয়েছে।`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('greenshop_current_user');
    } catch {
      // fallback
    }
    triggerToast('সফলভাবে লগআউট করা হয়েছে।');
  };

  // Wishlist / Favorites State (Persisted in localStorage)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('greenshop_favorites');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return ['p1', 'p3'];
  });

  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const isFav = prev.includes(productId);
      const updated = isFav ? prev.filter((id) => id !== productId) : [...prev, productId];
      try {
        localStorage.setItem('greenshop_favorites', JSON.stringify(updated));
      } catch {
        // fallback
      }
      triggerToast(
        isFav ? 'পছন্দের তালিকা থেকে সরানো হয়েছে' : 'পছন্দের তালিকায় যুক্ত করা হয়েছে'
      );
      return updated;
    });
  };

  const categories = ['All', 'Electronics', 'Fashion', 'Home & Garden', 'Health', 'Organic Food'];

  // Notifications state helpers
  const unreadNotificationCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    triggerToast('সকল নোটিফিকেশন পড়া হয়েছে হিসেবে চিহ্নিত করা হয়েছে');
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    triggerToast('নোটিফিকেশন মুছে ফেলা হয়েছে');
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    triggerToast('সকল নোটিফিকেশন ক্লিয়ার করা হয়েছে');
  };

  const handleAddNotification = (
    notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'> & { timestamp?: string }
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: notif.timestamp || 'এইমাত্র',
      read: false,
      ...notif,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    triggerToast(`নতুন নোটিফিকেশন: ${notif.title}`);
  };

  const handleAddTestNotification = (presetType?: string) => {
    const samplePresets: Record<string, Omit<AppNotification, 'id' | 'timestamp' | 'read'>> = {
      order: {
        type: 'order',
        title: 'নতুন অর্ডার প্লেস হয়েছে (#GS-9021)',
        message: 'কাস্টমার রহিম (মিরপুর, ঢাকা) ২টি অর্গানিক হানি জার অর্ডার করেছেন। মোট বিল: ৳ ১,১৫০।',
        linkTab: 'tracking',
        actionLabel: 'অর্ডার ট্র্যাক করুন',
        priority: 'high',
      },
      product: {
        type: 'product',
        title: 'নতুন পণ্য মার্কেটপ্লেসে যুক্ত হয়েছে',
        message: 'রংপুর গ্রিন নার্সারি "ন্যাচারাল বনসাই ফাইকাস" আপলোড করেছে। স্টক সীমিত!',
        linkTab: 'marketplace',
        actionLabel: 'মার্কেটপ্লেস দেখুন',
        priority: 'normal',
      },
      live: {
        type: 'live',
        title: 'নতুন লাইভ বাজার শুরু হয়েছে',
        message: 'সিলেট ব্লেন্ডস স্টোর সরাসরি শ্রীমঙ্গল চা বাগান থেকে লাইভ সেলিং শুরু করেছে। এখনই যুক্ত হোন!',
        linkTab: 'live-bazar',
        actionLabel: 'লাইভ দেখুন',
        priority: 'normal',
      },
      chat: {
        type: 'chat',
        title: 'সেলারের নতুন উত্তর এসেছে',
        message: 'গ্রিন নার্সারি সাপোর্ট: "আপনার বনসাই আজই বিশেষ প্যাকেজিংয়ে পাঠানো হবে।"',
        linkTab: 'chat',
        actionLabel: 'চ্যাট অপেন করুন',
        priority: 'normal',
      },
    };

    const chosenKey = presetType || (['order', 'product', 'live', 'chat'][Math.floor(Math.random() * 4)]);
    const preset = samplePresets[chosenKey] || samplePresets['order'];
    handleAddNotification(preset);
  };

  // Toast notification
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    triggerToast(`"${product.title}" কার্টে যুক্ত হয়েছে`);

    const cartNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      type: 'order',
      title: `কার্টে আইটেম যুক্ত হয়েছে: ${product.title}`,
      message: `৳ ${product.price.toLocaleString()} মূল্যের "${product.title}" সফলভাবে আপনার কার্টে যুক্ত হয়েছে।`,
      timestamp: 'এইমাত্র',
      read: false,
      priority: 'normal',
    };
    setNotifications((prev) => [cartNotif, ...prev]);
  };

  const handleCheckoutSuccess = (orderId: string, total: number, itemCount: number) => {
    const orderNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      type: 'order',
      title: `অর্ডার নিশ্চিত হয়েছে (#${orderId})`,
      message: `আপনার মোট ৳ ${total.toLocaleString()} টাকার (${itemCount}টি আইটেম) অর্ডার সফলভাবে নিশ্চিত হয়েছে। পার্সেল ট্র্যাক করুন।`,
      timestamp: 'এইমাত্র',
      read: false,
      linkTab: 'tracking',
      actionLabel: 'ট্র্যাকিং দেখুন',
      priority: 'high',
    };
    setNotifications((prev) => [orderNotif, ...prev]);
    triggerToast(`অর্ডার #${orderId} সফলভাবে সম্পন্ন হয়েছে!`);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleChatWithSeller = (product: Product) => {
    setSelectedProductForChat(product);
    setActiveTab('chat');
  };

  const handleSelectTab = (tab: SidebarTab) => {
    setActiveTab(tab);
  };

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const matched = products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (quickFilter === 'organic' && !product.isOrganic) return false;
      if (quickFilter === 'handmade' && !product.isHandmade) return false;
      if (quickFilter === 'under-500' && product.price >= 500) return false;

      if (selectedCategory === 'Wishlist') {
        return favorites.includes(product.id);
      }

      return (
        selectedCategory === 'All' ||
        product.category === selectedCategory ||
        (selectedCategory === 'Home & Garden' && product.isHandmade) ||
        (selectedCategory === 'Organic Food' && product.isOrganic)
      );
    });

    const sorted = [...matched];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    } else if (sortBy === 'newest') {
      sorted.reverse();
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, favorites, quickFilter, sortBy]);

  const totalCartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const isLightFullBleedView = activeTab === 'dashboard' || activeTab === 'chat' || activeTab === 'tracking';

  return (
    <div
      onMouseMove={(e) => setPointerPos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setPointerPos(null)}
      className="relative min-h-screen greenshop-canvas text-neutral-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-neutral-950"
    >
      {/* Subtle interactive emerald ambient light following pointer */}
      {pointerPos && !isLightFullBleedView && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(520px circle at ${pointerPos.x}px ${pointerPos.y}px, rgba(16, 185, 129, 0.085), transparent 65%)`,
          }}
        />
      )}

      {/* Top Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenChat={() => setActiveTab('chat')}
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        unreadNotificationCount={unreadNotificationCount}
        products={products}
        onViewProduct={setSelectedProductForDetail}
        onAddToCart={handleAddToCart}
      />

      {/* Main Layout: Left Sidebar + Content Area */}
      <div className="relative z-10 flex-1 flex w-full max-w-[1920px] mx-auto">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          unreadChatCount={2}
          unreadNotificationCount={unreadNotificationCount}
          onOpenSettings={(section = 'settings') => {
            setQuickMenuSection(section);
            setIsQuickMenuOpen(true);
          }}
        />

        {/* Center/Right Content Area */}
        <main
          className={`flex-1 ${
            isLightFullBleedView
              ? 'p-0 overflow-y-auto bg-[#eef5f1] text-neutral-900'
              : 'px-3 sm:px-5 lg:px-6 py-4 overflow-y-auto'
          } max-w-full`}
        >
          {activeTab === 'chat' ? (
            <ChatView
              onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              selectedProductForChat={selectedProductForChat}
              onAddToCart={handleAddToCart}
              onViewProduct={setSelectedProductForDetail}
            />
          ) : activeTab === 'video' ? (
            <ProductReelsView
              onAddToCart={handleAddToCart}
              onViewProduct={setSelectedProductForDetail}
            />
          ) : activeTab === 'home' || activeTab === 'marketplace' ? (
            <div>
              {/* Trust & Guarantee Strip */}
              <TrustBanner />

              {/* Hero Promotional Banner */}
              <AdBoard onSelectCategory={setSelectedCategory} />

              {/* Category Filter Chips, Quick Filters & Sorting */}
              <CategoryChips
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                favoriteCount={favorites.length}
                sortBy={sortBy}
                onSortChange={setSortBy}
                quickFilter={quickFilter}
                onQuickFilterChange={setQuickFilter}
                totalResults={filteredProducts.length}
              />

              {/* Active Search Feedback */}
              {searchQuery && (
                <div className="mb-4 flex items-center justify-between text-xs text-neutral-300 bg-[#0d1813]/90 px-3.5 py-2.5 rounded-lg border border-emerald-900/50">
                  <span>
                    সার্চ ফলাফল: <strong className="text-white">"{searchQuery}"</strong> ({filteredProducts.length}টি পণ্য)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-emerald-400 font-semibold hover:underline cursor-pointer"
                  >
                    সার্চ মুছুন
                  </button>
                </div>
              )}

              {/* Wishlist Active Banner */}
              {selectedCategory === 'Wishlist' && (
                <div className="mb-4 flex items-center justify-between px-4 py-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-xs">
                  <span className="font-semibold text-rose-200">
                    আপনার পছন্দের তালিকাভুক্ত পণ্য ({filteredProducts.length}টি)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="text-emerald-300 hover:text-white font-medium underline cursor-pointer"
                  >
                    সব পণ্য দেখুন
                  </button>
                </div>
              )}

              {/* Product Grid */}
              {filteredProducts.length > 0 ? (
                <div
                  id="products-grid-container"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4"
                >
                  {filteredProducts.map((product) => {
                    const isInCart = cart.some((i) => i.product.id === product.id);
                    const isFavorite = favorites.includes(product.id);
                    return (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onViewProduct={setSelectedProductForDetail}
                        onQuickBuy={setSelectedProductForDetail}
                        isFavorite={isFavorite}
                        onToggleFavorite={handleToggleFavorite}
                        isInCart={isInCart}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="py-16 text-center bg-[#0d1813]/90 rounded-xl border border-emerald-900/50 p-8">
                  <p className="text-sm font-semibold text-white mb-1">
                    আপনার খোঁজার সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি।
                  </p>
                  <p className="text-xs text-neutral-400 mb-4">
                    অন্য ক্যাটাগরি নির্বাচন করুন অথবা "Tea", "Pottery", বা "Honey" লিখে খুঁজুন।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setQuickFilter('all');
                      setSortBy('featured');
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                  >
                    সব ফিল্টার রিসেট করুন
                  </button>
                </div>
              )}

              {/* Storefront Footer in Obsidian-Emerald Blend */}
              <footer className="mt-10 pt-8 pb-6 border-t border-emerald-900/50 bg-[#08110c]/90 -mx-3 sm:-mx-5 lg:-mx-6 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-neutral-400">
                  <div className="space-y-2">
                    <div className="text-base font-extrabold tracking-tight text-white">
                      Green<span className="text-emerald-400">Shop</span>
                    </div>
                    <p className="leading-relaxed text-neutral-400">
                      সরাসরি বাংলাদেশের বিশ্বস্ত খামারি ও কারিগরদের কাছ থেকে খাঁটি অর্গানিক খাবার, গাছ ও হস্তশিল্প পণ্য আপনার দরজায়।
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-neutral-100">কাস্টমার কেয়ার</h4>
                    <ul className="space-y-1.5">
                      <li>
                        <button
                          type="button"
                          onClick={() => setActiveTab('tracking')}
                          className="hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          অর্ডার ট্র্যাক করুন
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickMenuSection('settings');
                            setIsQuickMenuOpen(true);
                          }}
                          className="hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          সেটিংস (Settings)
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickMenuSection('report');
                            setIsQuickMenuOpen(true);
                          }}
                          className="hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          সমস্যা রিপোর্ট করুন
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickMenuSection('customer_service');
                            setIsQuickMenuOpen(true);
                          }}
                          className="hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          কাস্টমার সার্ভিস
                        </button>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-neutral-100">যোগাযোগ</h4>
                    <ul className="space-y-1.5 text-neutral-400">
                      <li className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="tabular-nums">01712-987654 (সকাল ৯টা – রাত ১১টা)</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-emerald-400" />
                        <span>support@greenshopbd.com</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>মিরপুর ১০, ঢাকা-১২১৬, বাংলাদেশ</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-neutral-100">নিরাপদ পেমেন্ট</h4>
                    <p className="text-neutral-300 leading-relaxed">
                      Cash on Delivery • bKash • Nagad • Rocket
                    </p>
                    <p className="text-[11px] text-emerald-400/90">
                      ৳১,৫০০+ অর্ডারে সারাদেশে ফ্রি হোম ডেলিভারি।
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-emerald-950/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span>© 2026 GreenShop Bangladesh. সর্বস্বত্ব সংরক্ষিত।</span>
                  <span>৭ দিনের সহজ রিটার্ন ও ১০০% খাঁটি পণ্যের নিশ্চয়তা</span>
                </div>
              </footer>
            </div>
          ) : activeTab === 'live-bazar' ? (
            <LiveBazarView
              onAddToCart={handleAddToCart}
              onOpenChat={() => setIsChatOpen(true)}
            />
          ) : activeTab === 'tracking' ? (
            <TrackingView onBackToOrders={() => setActiveTab('marketplace')} />
          ) : activeTab === 'dashboard' ? (
            <DashboardView />
          ) : activeTab === 'local-market' ? (
            <LocalMarketView
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setActiveTab('home');
              }}
              onAddToCart={handleAddToCart}
            />
          ) : activeTab === 'business-deal' ? (
            <div className="space-y-5 max-w-4xl mx-auto">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">
                  B2B Wholesale & Business Deals
                </h2>
                <p className="text-xs text-neutral-400">
                  সিলেটের অর্গানিক চা এবং রেস্টুরেন্টের জন্য টেরাকোটা ক্রোকারিজ পাইকারি মূল্যে সরাসরি সরবরাহ।
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0e1914]/90 rounded-xl p-5 border border-emerald-900/50 hover:border-emerald-500/45 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wide">
                      Bulk Wholesale • 25kg+
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">
                      Sylhet Garden Direct Tea Consignment
                    </h3>
                    <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                      Supplying premium cafes, resorts, and eco-brands. Vacuum packed with laboratory test certificates and traceability.
                    </p>
                    <div className="mt-4 p-3 bg-[#09120e] border border-emerald-900/50 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between text-neutral-300">
                        <span>Wholesale Rate:</span>
                        <span className="font-bold text-emerald-400 tabular-nums">৳ 1,200 / kg</span>
                      </div>
                      <div className="flex justify-between text-neutral-400 text-[11px]">
                        <span>Minimum Order (MOQ):</span>
                        <span>10 kg</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductForChat(INITIAL_PRODUCTS[0]);
                      setActiveTab('chat');
                    }}
                    className="mt-4 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Inquire via B2B Chat</span>
                  </button>
                </div>

                <div className="bg-[#0e1914]/90 rounded-xl p-5 border border-emerald-900/50 hover:border-emerald-500/45 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide">
                      Artisan Contract • 100+ Pieces
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">
                      Custom Embossed Terracotta Crockery
                    </h3>
                    <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                      Custom brand stamp on artisanal clay tea sets, cups, and bowls for restaurants, corporate gifts, and export.
                    </p>
                    <div className="mt-4 p-3 bg-[#09120e] border border-emerald-900/50 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between text-neutral-300">
                        <span>Unit Rate:</span>
                        <span className="font-bold text-amber-400 tabular-nums">৳ 280 / set</span>
                      </div>
                      <div className="flex justify-between text-neutral-400 text-[11px]">
                        <span>Minimum Order (MOQ):</span>
                        <span>50 sets</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductForChat(INITIAL_PRODUCTS[1]);
                      setActiveTab('chat');
                    }}
                    className="mt-4 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Inquire via B2B Chat</span>
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === 'profile' ? (
            <ProfileView
              onAddToCart={handleAddToCart}
              onOpenChat={() => setActiveTab('chat')}
              onViewProduct={setSelectedProductForDetail}
              currentUser={currentUser}
              onProductPublished={(newProd) => {
                setProducts((prev) => [newProd, ...prev]);
                const publishNotif: AppNotification = {
                  id: `notif-${Date.now()}`,
                  type: 'product',
                  title: `নতুন প্রোডাক্ট পোস্ট: ${newProd.title}`,
                  message: `আপনার পোস্ট সফলভাবে পাবলিশ হয়েছে (৳ ${newProd.price})। এটি প্রোফাইল ও মার্কেটপ্লেসে লাইভ প্রদর্শিত হচ্ছে।`,
                  timestamp: 'এইমাত্র',
                  read: false,
                  linkTab: 'profile',
                  actionLabel: 'পোস্ট দেখুন',
                  priority: 'high',
                };
                setNotifications((prev) => [publishNotif, ...prev]);
                triggerToast(`"${newProd.title}" সফলভাবে পাবলিশ হয়েছে!`);
              }}
            />
          ) : activeTab === 'notifications' ? (
            <NotificationsView
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onDeleteNotification={handleDeleteNotification}
              onClearAll={handleClearAllNotifications}
              onNavigateTab={(tab) => {
                handleSelectTab(tab);
              }}
              onAddTestNotification={handleAddTestNotification}
            />
          ) : null}
        </main>
      </div>

      {/* Clean Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#0d1c15] border border-emerald-500/40 text-emerald-50 text-xs font-medium shadow-xl">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals and Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckoutSuccess={handleCheckoutSuccess}
        currentUser={currentUser}
        onOpenTracking={() => setActiveTab('tracking')}
      />

      <ChatModal
        isOpen={isChatOpen}
        onClose={() => {
          setIsChatOpen(false);
          setSelectedProductForChat(null);
        }}
        selectedProductForChat={selectedProductForChat}
      />

      <ProductDetailModal
        product={selectedProductForDetail}
        onClose={() => setSelectedProductForDetail(null)}
        onAddToCart={handleAddToCart}
        onChatWithSeller={handleChatWithSeller}
        currentUser={currentUser}
        onOpenTracking={() => setActiveTab('tracking')}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <QuickMenuModal
        isOpen={isQuickMenuOpen}
        onClose={() => setIsQuickMenuOpen(false)}
        defaultSection={quickMenuSection}
      />
    </div>
  );
}
