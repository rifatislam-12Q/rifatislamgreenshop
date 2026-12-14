import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Settings,
  ArrowRight,
  Plus,
  Trash2,
  Edit2,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AdItem } from '../types';
import { INITIAL_ADS } from '../data/ads';

interface AdBoardProps {
  onSelectCategory?: (category: string) => void;
}

export const AdBoard: React.FC<AdBoardProps> = ({ onSelectCategory }) => {
  const [ads, setAds] = useState<AdItem[]>(() => {
    try {
      const saved = localStorage.getItem('greenshop_ads_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return INITIAL_ADS;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [formData, setFormData] = useState<Partial<AdItem>>({
    badge: 'SPONSORED PROMO',
    title: '',
    subtitle: '',
    discountText: 'SPECIAL DISCOUNT',
    imageUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=1200&auto=format&fit=crop&q=80',
    actionText: 'Explore Collection',
    targetCategory: 'Home & Garden',
    sponsorName: 'GreenShop Admin Special',
    isActive: true,
  });

  const activeAds = ads.filter((ad) => ad.isActive);

  useEffect(() => {
    if (isPaused || activeAds.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeAds.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, activeAds.length]);

  useEffect(() => {
    if (currentIndex >= activeAds.length && activeAds.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeAds.length, currentIndex]);

  const showNotice = (msg: string) => {
    setAdminNotice(msg);
    setTimeout(() => setAdminNotice(null), 2600);
  };

  const saveAds = (newAds: AdItem[]) => {
    setAds(newAds);
    try {
      localStorage.setItem('greenshop_ads_v1', JSON.stringify(newAds));
    } catch {
      // ignore
    }
  };

  const handleNext = () => {
    if (activeAds.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeAds.length);
  };

  const handlePrev = () => {
    if (activeAds.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeAds.length) % activeAds.length);
  };

  const handleToggleAdStatus = (adId: string) => {
    const updated = ads.map((a) => (a.id === adId ? { ...a, isActive: !a.isActive } : a));
    saveAds(updated);
  };

  const handleDeleteAd = (adId: string) => {
    if (ads.length <= 1) {
      showNotice('কমপক্ষে একটি ব্যানার সিস্টেমে থাকতে হবে।');
      return;
    }
    const updated = ads.filter((a) => a.id !== adId);
    saveAds(updated);
    showNotice('ব্যানারটি মুছে ফেলা হয়েছে।');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      showNotice('দয়া করে ব্যানারের শিরোনাম লিখুন।');
      return;
    }

    if (editingAd) {
      const updated = ads.map((a) =>
        a.id === editingAd.id ? ({ ...a, ...formData } as AdItem) : a
      );
      saveAds(updated);
      setEditingAd(null);
      showNotice('ব্যানার সফলভাবে আপডেট হয়েছে।');
    } else {
      const newAd: AdItem = {
        id: `ad-${Date.now()}`,
        badge: formData.badge || 'PROMOTION',
        title: formData.title || '',
        subtitle: formData.subtitle || '',
        discountText: formData.discountText || '',
        imageUrl:
          formData.imageUrl ||
          'https://images.unsplash.com/photo-1545241047-6083a3684587?w=1200&auto=format&fit=crop&q=80',
        actionText: formData.actionText || 'Shop Now',
        targetCategory: formData.targetCategory || 'All',
        sponsorName: formData.sponsorName || 'GreenShop Partner',
        isActive: true,
        bgGradient: 'from-[#06140e]/92 via-[#091f16]/65 to-neutral-950/35',
      };
      saveAds([newAd, ...ads]);
      setIsCreatingNew(false);
      showNotice('নতুন ব্যানার প্রকাশিত হয়েছে।');
    }

    setFormData({
      badge: 'SPONSORED PROMO',
      title: '',
      subtitle: '',
      discountText: 'SPECIAL DISCOUNT',
      imageUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=1200&auto=format&fit=crop&q=80',
      actionText: 'Explore Collection',
      targetCategory: 'Home & Garden',
      sponsorName: 'GreenShop Admin Special',
      isActive: true,
    });
  };

  const handleStartEdit = (ad: AdItem) => {
    setEditingAd(ad);
    setFormData(ad);
    setIsCreatingNew(false);
  };

  const handleResetDefaults = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    saveAds(INITIAL_ADS);
    setConfirmReset(false);
    setIsAdminOpen(false);
  };

  const presetImages = [
    { label: 'Tea Garden', url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Monstera Plant', url: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Clay Pottery', url: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Organic Honey', url: 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?w=1200&auto=format&fit=crop&q=80' },
    { label: 'Mini Succulents', url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1200&auto=format&fit=crop&q=80' },
  ];

  const currentAd = activeAds[currentIndex] || ads[0];

  return (
    <div className="mb-5">
      {currentAd ? (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative w-full rounded-xl overflow-hidden border border-emerald-800/50 bg-[#08120d] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] group"
        >
          {/* Admin Control Button on Hover */}
          <button
            type="button"
            onClick={() => setIsAdminOpen(true)}
            className="absolute top-3 right-3 z-30 p-2 rounded-lg bg-[#09120d]/85 hover:bg-[#09120d] text-emerald-300 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border border-emerald-700/40"
            title="Manage Banner Ads"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Hero Photography + Forest-Black Scrim */}
          <div className="absolute inset-0 z-0">
            <img
              src={currentAd.imageUrl}
              alt={currentAd.title}
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#05110c]/92 via-[#091d14]/65 to-neutral-950/25" />
          </div>

          {/* Content */}
          <div className="relative z-10 p-5 sm:p-7 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-5 min-h-[180px] sm:min-h-[210px]">
            <div className="max-w-xl space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-emerald-300">
                <span>{currentAd.badge}</span>
                {currentAd.discountText && (
                  <>
                    <span className="text-white/35">•</span>
                    <span className="text-amber-300">{currentAd.discountText}</span>
                  </>
                )}
                {currentAd.sponsorName && (
                  <>
                    <span className="text-white/35 hidden sm:inline">•</span>
                    <span className="text-neutral-300 normal-case font-normal hidden sm:inline">
                      {currentAd.sponsorName}
                    </span>
                  </>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug">
                {currentAd.title}
              </h2>

              <p className="text-xs sm:text-sm text-neutral-200 line-clamp-2 leading-relaxed max-w-lg">
                {currentAd.subtitle}
              </p>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (currentAd.targetCategory && onSelectCategory) {
                    onSelectCategory(currentAd.targetCategory);
                  }
                }}
                className="group/cta px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <span>{currentAd.actionText}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-0.5" />
              </button>

              {activeAds.length > 1 && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {activeAds.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === currentIndex
                            ? 'w-5 bg-emerald-400'
                            : 'w-1.5 bg-white/40 hover:bg-white/75'
                        }`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-white/75 tabular-nums">
                    {currentIndex + 1}/{activeAds.length}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Left / Right Arrows */}
          {activeAds.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#09120d]/85 hover:bg-emerald-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-white/15 cursor-pointer"
                aria-label="Previous Banner"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#09120d]/85 hover:bg-emerald-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-white/15 cursor-pointer"
                aria-label="Next Banner"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="p-6 text-center bg-[#0e1914] rounded-xl border border-emerald-900/50 text-neutral-400">
          <p className="text-sm">বর্তমানে কোনো প্রোমোশনাল ব্যানার চালু নেই।</p>
          <button
            type="button"
            onClick={() => setIsAdminOpen(true)}
            className="mt-2 text-xs text-emerald-400 font-semibold hover:underline cursor-pointer"
          >
            ব্যানার ম্যানেজার খুলুন
          </button>
        </div>
      )}

      {/* Admin Control Modal */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[#0d1813] border border-emerald-800/60 text-neutral-100 rounded-xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-emerald-900/50 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">GreenShop Banner Manager</h3>
                  <p className="text-xs text-neutral-400">
                    হোমপেজের ব্যানার চালু, পরিবর্তন বা নতুন অফার যোগ করুন
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsAdminOpen(false);
                  setEditingAd(null);
                  setIsCreatingNew(false);
                }}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {adminNotice && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-medium">
                {adminNotice}
              </div>
            )}

            <div className="flex-1 overflow-y-auto py-4 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                  Configured Banners ({ads.length})
                </h4>

                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(true);
                    setEditingAd(null);
                    setFormData({
                      badge: 'SEASONAL OFFER',
                      title: '',
                      subtitle: '',
                      discountText: 'FLAT 20% OFF',
                      imageUrl: presetImages[0].url,
                      actionText: 'Shop Now',
                      targetCategory: 'Organic Food',
                      sponsorName: 'GreenShop Partner',
                      isActive: true,
                    });
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>নতুন ব্যানার</span>
                </button>
              </div>

              {(isCreatingNew || editingAd) && (
                <form
                  onSubmit={handleSaveForm}
                  className="p-4 rounded-xl bg-[#09120e] border border-emerald-800/50 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-emerald-900/50 pb-2">
                    <span className="text-xs font-semibold text-emerald-300">
                      {editingAd ? `Edit: "${editingAd.title}"` : 'নতুন প্রোমোশনাল ব্যানার তৈরি করুন'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAd(null);
                        setIsCreatingNew(false);
                      }}
                      className="text-xs text-neutral-400 hover:text-white cursor-pointer"
                    >
                      বাতিল
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1">
                        Title / Headline *
                      </label>
                      <input
                        type="text"
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g. Sreemangal Organic Tea 1kg Combo"
                        className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1">
                        Kicker Label
                      </label>
                      <input
                        type="text"
                        value={formData.badge || ''}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        placeholder="e.g. FEATURED OFFER"
                        className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-neutral-300 block mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      placeholder="Short offer description..."
                      className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1">
                        Discount Text
                      </label>
                      <input
                        type="text"
                        value={formData.discountText || ''}
                        onChange={(e) => setFormData({ ...formData, discountText: e.target.value })}
                        placeholder="e.g. 20% OFF"
                        className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1">
                        Button Text
                      </label>
                      <input
                        type="text"
                        value={formData.actionText || ''}
                        onChange={(e) => setFormData({ ...formData, actionText: e.target.value })}
                        placeholder="e.g. Shop Now"
                        className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1">
                        Target Category
                      </label>
                      <select
                        value={formData.targetCategory || 'All'}
                        onChange={(e) => setFormData({ ...formData, targetCategory: e.target.value })}
                        className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="All">All Categories</option>
                        <option value="Organic Food">Organic Food</option>
                        <option value="Home & Garden">Home & Garden</option>
                        <option value="Health">Health</option>
                        <option value="Fashion">Fashion</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-neutral-300 block mb-1">
                      Banner Image URL
                    </label>
                    <input
                      type="url"
                      value={formData.imageUrl || ''}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-[#0d1813] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[11px] text-neutral-400">Presets:</span>
                      {presetImages.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setFormData({ ...formData, imageUrl: p.url })}
                          className="text-[11px] px-2 py-0.5 rounded bg-[#0d1813] border border-emerald-900/60 hover:border-emerald-500 text-neutral-300 hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    >
                      {editingAd ? 'পরিবর্তন সেভ করুন' : 'ব্যানার পাবলিশ করুন'}
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-emerald-950/80 border border-emerald-900/50 rounded-xl overflow-hidden bg-[#09120e]">
                {ads.map((ad) => (
                  <div
                    key={ad.id}
                    className={`p-3 flex items-center justify-between gap-3 ${
                      ad.isActive ? '' : 'opacity-55'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-16 h-11 rounded-md overflow-hidden shrink-0 border border-emerald-900/60 bg-neutral-900">
                        <img
                          src={ad.imageUrl}
                          alt={ad.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{ad.title}</p>
                        <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                          {ad.badge} • {ad.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleAdStatus(ad.id)}
                        className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border transition-colors cursor-pointer ${
                          ad.isActive
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/25'
                            : 'bg-[#0d1813] text-neutral-400 border-emerald-900/50 hover:text-white'
                        }`}
                        title={ad.isActive ? 'Pause Banner' : 'Activate Banner'}
                      >
                        {ad.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">{ad.isActive ? 'Active' : 'Paused'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(ad)}
                        className="p-1.5 rounded-lg bg-[#0d1813] hover:bg-emerald-950/70 text-neutral-300 border border-emerald-900/50 transition-colors cursor-pointer"
                        title="Edit banner"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAd(ad.id)}
                        className="p-1.5 rounded-lg bg-[#0d1813] hover:bg-rose-950/50 text-rose-400 border border-emerald-900/50 hover:border-rose-500/40 transition-colors cursor-pointer"
                        title="Delete banner"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-emerald-900/50 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={handleResetDefaults}
                className={`text-xs cursor-pointer ${
                  confirmReset
                    ? 'text-rose-400 font-semibold'
                    : 'text-neutral-400 hover:text-white underline'
                }`}
              >
                {confirmReset ? 'নিশ্চিত করতে আবার ক্লিক করুন' : 'ডিফল্ট ব্যানারে রিসেট করুন'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAdminOpen(false);
                  setEditingAd(null);
                  setIsCreatingNew(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
