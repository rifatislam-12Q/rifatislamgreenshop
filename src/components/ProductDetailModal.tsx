import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  ShoppingCart,
  MessageSquare,
  ShieldCheck,
  Truck,
  RefreshCw,
  Check,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  Send,
  Award,
  Box,
  CheckCircle2,
  MapPin,
  Phone,
  User as UserIcon,
  CreditCard,
  Building,
  Home,
  CheckCircle,
  Package,
  Video,
  Tag,
  Smartphone,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { Product, CurrentUser, InvoiceData, PaymentMethodType } from '../types';
import {
  BD_DIVISIONS,
  FREE_DELIVERY_THRESHOLD,
  MERCHANT_WALLET_NUMBER,
  calculatePromo,
  saveOrderToTracking,
} from '../utils/checkout';
import { InvoiceModal } from './InvoiceModal';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onChatWithSeller: (product: Product) => void;
  currentUser?: CurrentUser | null;
  onOpenTracking?: () => void;
}

interface CustomerReview {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  date: string;
  verified: boolean;
  comment: string;
  likes: number;
  userLiked?: boolean;
}

const getProductGallery = (product: Product): string[] => {
  if (product.galleryImages && product.galleryImages.length > 0) {
    return [product.image, ...product.galleryImages];
  }

  const titleLower = product.title.toLowerCase();
  const descLower = product.description.toLowerCase();

  if (titleLower.includes('tea') || descLower.includes('tea')) {
    return [
      product.image,
      'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (titleLower.includes('pottery') || titleLower.includes('clay') || titleLower.includes('teapot')) {
    return [
      product.image,
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (titleLower.includes('plant') || titleLower.includes('monstera') || titleLower.includes('succulent')) {
    return [
      product.image,
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=800&auto=format&fit=crop&q=80',
    ];
  }

  if (titleLower.includes('honey')) {
    return [
      product.image,
      'https://images.unsplash.com/photo-1587049352847-4a222e784d38?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1587049352851-8d4e89133924?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1471943311424-646960669fbc?w=800&auto=format&fit=crop&q=80',
    ];
  }

  return [
    product.image,
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1506617420156-8e4536971650?w=800&auto=format&fit=crop&q=80',
  ];
};

const getProductVideo = (product: Product): string => {
  if (product.videoUrl) return product.videoUrl;

  const titleLower = product.title.toLowerCase();
  const descLower = product.description.toLowerCase();

  if (titleLower.includes('tea') || descLower.includes('tea')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-fresh-tea-leaves-in-a-cup-41126-large.mp4';
  }
  if (titleLower.includes('pottery') || titleLower.includes('clay') || titleLower.includes('teapot')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-potter-working-with-clay-on-a-wheel-41129-large.mp4';
  }
  if (titleLower.includes('plant') || titleLower.includes('monstera') || titleLower.includes('succulent')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-hand-holding-a-small-monstera-plant-41121-large.mp4';
  }
  if (titleLower.includes('honey')) {
    return 'https://assets.mixkit.co/videos/preview/mixkit-honey-falling-from-a-wooden-spoon-41125-large.mp4';
  }

  return 'https://assets.mixkit.co/videos/preview/mixkit-fresh-tea-leaves-in-a-cup-41126-large.mp4';
};

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onChatWithSeller,
  currentUser = null,
  onOpenTracking,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'reviews'>('info');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAddedCart, setJustAddedCart] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [selectedFilter, setSelectedFilter] = useState<'all' | '5star' | 'verified'>('all');

  const [showBuyNowModal, setShowBuyNowModal] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [generatedOrderNumber, setGeneratedOrderNumber] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmedInvoice, setConfirmedInvoice] = useState<InvoiceData | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const [formData, setFormData] = useState<{
    fullName: string;
    phone: string;
    division: string;
    district: string;
    thana: string;
    union: string;
    village: string;
    paymentMethod: PaymentMethodType;
    trxId: string;
    notes: string;
  }>({
    fullName: '',
    phone: '',
    division: BD_DIVISIONS[0],
    district: '',
    thana: '',
    union: '',
    village: '',
    paymentMethod: 'cash_on_delivery',
    trxId: '',
    notes: '',
  });

  const [reviews, setReviews] = useState<CustomerReview[]>([
    {
      id: 'rev-1',
      author: 'Tanvir Hossain',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80',
      rating: 5,
      date: 'গতকাল',
      verified: true,
      comment:
        'অসাধারণ কোয়ালিটি! প্যাকেজিং খুব নিখুঁত ছিল এবং সময়মতো ডেলিভারি পেয়েছি। প্রোডাক্টের ফিনিশিং একদম ছবির মতো। ধন্যবাদ GreenShop!',
      likes: 14,
      userLiked: false,
    },
    {
      id: 'rev-2',
      author: 'Sadia Rahman',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80',
      rating: 5,
      date: '৩ দিন আগে',
      verified: true,
      comment:
        '১০০% খাঁটি ও অর্গানিক জিনিস। সেলারের ব্যবহারও অনেক অমায়িক ছিল। সবার কাছে রেকমেন্ড করব।',
      likes: 8,
      userLiked: false,
    },
    {
      id: 'rev-3',
      author: 'Rashid Al Mamun',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80',
      rating: 4,
      date: '১ সপ্তাহ আগে',
      verified: true,
      comment:
        'খুব ভালো প্রোডাক্ট। ডেলিভারি ২ দিনের মধ্যে চলে এসেছে। মাটির গন্ধ ও ন্যাচারাল ভাবটা খুব সুন্দর।',
      likes: 5,
      userLiked: false,
    },
    {
      id: 'rev-4',
      author: 'Nusrat Jahan',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&auto=format&fit=crop&q=80',
      rating: 5,
      date: '২ সপ্তাহ আগে',
      verified: true,
      comment:
        'একদম অথেনটিক ও ফ্রেশ জিনিস। ছবিতে যেমন দেখিয়েছে বাস্তবেও তেমন পেয়েছি। ডেলিভারি ম্যান খুব হেল্পফুল ছিল।',
      likes: 11,
      userLiked: false,
    },
  ]);

  useEffect(() => {
    setActiveTab('info');
    setCurrentImageIndex(0);
    setQuantity(1);
    setShowBuyNowModal(false);
    setOrderConfirmed(false);
    setJustAddedCart(false);
    setCheckoutError('');
    setPromoInput('');
    setAppliedPromo('');
    setPromoFeedback(null);
    setConfirmedInvoice(null);
    setShowInvoiceModal(false);
    if (currentUser?.isLoggedIn) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name,
        phone:
          prev.phone ||
          (/^01\d{8,9}$/.test(currentUser.phoneOrEmail.replace(/\s+/g, ''))
            ? currentUser.phoneOrEmail
            : ''),
      }));
    }
  }, [product, currentUser]);

  if (!product) return null;

  const gallery = getProductGallery(product);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const handleAddToCartOnly = () => {
    onAddToCart(product, quantity);
    setJustAddedCart(true);
    setTimeout(() => setJustAddedCart(false), 2000);
  };

  const handleLikeReview = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              likes: r.userLiked ? r.likes - 1 : r.likes + 1,
              userLiked: !r.userLiked,
            }
          : r
      )
    );
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const newRev: CustomerReview = {
      id: `rev-${Date.now()}`,
      author: newReviewAuthor.trim() || 'Verified Buyer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80',
      rating: newReviewRating,
      date: 'এইমাত্র',
      verified: true,
      comment: newReviewText.trim(),
      likes: 0,
      userLiked: false,
    };

    setReviews([newRev, ...reviews]);
    setNewReviewText('');
    setNewReviewAuthor('');
    setShowReviewForm(false);
  };

  const subtotal = product.price * quantity;
  const baseDelivery =
    subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : formData.division.includes('Dhaka')
      ? 60
      : 120;
  const promoResult = calculatePromo(appliedPromo, subtotal, baseDelivery);
  const discountAmount = promoResult.discount;
  const deliveryCharge = promoResult.delivery;
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryCharge);

  const handleApplyPromo = (codeOverride?: string) => {
    const targetCode = (codeOverride ?? promoInput).trim();
    if (!targetCode) {
      setAppliedPromo('');
      setPromoFeedback(null);
      return;
    }
    const res = calculatePromo(targetCode, subtotal, baseDelivery);
    if (res.valid) {
      setAppliedPromo(res.normalizedCode);
      setPromoInput(res.normalizedCode);
      setPromoFeedback({ ok: true, text: res.message });
    } else {
      setAppliedPromo('');
      setPromoFeedback({ ok: false, text: res.message });
    }
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (
      !formData.fullName.trim() ||
      !formData.phone.trim() ||
      !formData.district.trim() ||
      !formData.thana.trim() ||
      !formData.village.trim()
    ) {
      setCheckoutError('দয়া করে আপনার নাম, মোবাইল নম্বর, জেলা, থানা এবং গ্রামের নাম পূরণ করুন।');
      return;
    }

    if (formData.paymentMethod !== 'cash_on_delivery' && formData.trxId.trim().length < 5) {
      setCheckoutError('অনলাইন পেমেন্টের জন্য সঠিক Transaction ID (TrxID) প্রদান করুন।');
      return;
    }

    const orderNum = `GS-${Math.floor(100000 + Math.random() * 900000)}`;
    setGeneratedOrderNumber(orderNum);
    const fullAddress = `${formData.village}, ${formData.union ? formData.union + ', ' : ''}${formData.thana}, ${formData.district}, ${formData.division.split(' ')[0]}`;

    const invoice: InvoiceData = {
      orderNumber: orderNum,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      customerName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      address: fullAddress,
      paymentMethod: formData.paymentMethod,
      trxId: formData.paymentMethod !== 'cash_on_delivery' ? formData.trxId.trim().toUpperCase() : undefined,
      promoCode: appliedPromo || undefined,
      discountAmount,
      deliveryCharge,
      subtotal,
      totalAmount: finalTotal,
      items: [
        {
          title: product.title,
          vendor: product.vendor,
          quantity,
          unitPrice: product.price,
        },
      ],
    };

    saveOrderToTracking({
      id: `track-${Date.now()}`,
      orderNumber: orderNum,
      productTitle: product.title,
      productImage: product.image,
      vendor: product.vendor,
      price: finalTotal,
      quantity,
      recipient: formData.fullName.trim(),
      phone: formData.phone.trim(),
      address: fullAddress,
      paymentMethod: formData.paymentMethod,
      trxId: invoice.trxId,
      promoCode: invoice.promoCode,
      discountAmount,
      deliveryCharge,
      subtotal,
      items: invoice.items,
      stage: 1,
      stageLabel: 'Seller',
      currentLocationNote:
        formData.paymentMethod === 'cash_on_delivery'
          ? 'অর্ডার গৃহীত হয়েছে (ক্যাশ অন ডেলিভারি)। প্যাকেজিং চলছে।'
          : `পেমেন্ট (${formData.paymentMethod.toUpperCase()} · ${invoice.trxId}) ভেরিফাইড। প্যাকেজিং চলছে।`,
      estimatedDelivery: formData.division.includes('Dhaka')
        ? '২৪-৪৮ ঘণ্টার মধ্যে'
        : '৪৮-৭২ ঘণ্টার মধ্যে',
      placedTime: 'এইমাত্র',
    });

    setConfirmedInvoice(invoice);
    setOrderConfirmed(true);
  };

  const filteredReviews = reviews.filter((r) => {
    if (selectedFilter === '5star') return r.rating === 5;
    if (selectedFilter === 'verified') return r.verified;
    return true;
  });

  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-[2px] overflow-y-auto">
      <div
        id="product-detail-modal"
        className="relative w-full max-w-4xl bg-[#0c1712] border border-emerald-800/60 rounded-xl overflow-hidden shadow-2xl text-neutral-100 my-auto max-h-[92vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-emerald-900/50 flex items-center justify-between bg-[#09120d] shrink-0">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
              {product.category}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {product.title}
            </h2>
          </div>

          <button
            id="close-product-detail-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 transition-colors cursor-pointer shrink-0"
            title="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Gallery Slider */}
          <div className="space-y-2.5">
            <div className="relative w-full h-60 sm:h-72 md:h-80 rounded-xl overflow-hidden bg-[#070d0a] border border-emerald-900/50 group">
              <img
                src={gallery[currentImageIndex]}
                alt={`${product.title} view ${currentImageIndex + 1}`}
                className="w-full h-full object-cover object-center"
              />

              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#09120d]/85 hover:bg-emerald-600 text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                title="Previous Image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#09120d]/85 hover:bg-emerald-600 text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
                title="Next Image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {discountPct > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-bold">
                  -{discountPct}% ছাড়
                </span>
              )}

              <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-md bg-black/75 text-white text-[11px] tabular-nums">
                {currentImageIndex + 1} / {gallery.length}
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    idx === currentImageIndex
                      ? 'border-emerald-400'
                      : 'border-emerald-950 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Underlined Tabs */}
          <div className="flex items-center justify-between border-b border-emerald-900/50">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('info');
                  setShowBuyNowModal(false);
                }}
                className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'info'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <Box className="w-4 h-4" />
                <span>প্রোডাক্ট বিস্তারিত</span>
                <span className="text-[11px] font-normal text-neutral-400 tabular-nums">
                  (Stock: {product.stock})
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  setShowBuyNowModal(false);
                }}
                className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'reviews'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>ক্রেতাদের রিভিউ ({product.reviewsCount + reviews.length})</span>
              </button>
            </div>

            {activeTab === 'reviews' && (
              <button
                type="button"
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="mb-2 px-3 py-1.5 bg-[#08100c] hover:bg-emerald-950/70 text-emerald-300 border border-emerald-800/50 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {showReviewForm ? 'ফর্ম বন্ধ করুন' : '+ রিভিউ লিখুন'}
              </button>
            )}
          </div>

          {/* VIEW 1: PRODUCT INFO */}
          {activeTab === 'info' && (
            <div className="space-y-5">
              {/* Price & Quick Info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-emerald-900/50">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                    {product.isOrganic && (
                      <span className="text-emerald-400 font-semibold">১০০% অর্গানিক</span>
                    )}
                    {product.isOrganic && product.isHandmade && <span>•</span>}
                    {product.isHandmade && (
                      <span className="text-amber-400 font-semibold">হ্যান্ডক্রাফটেড</span>
                    )}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {product.title}
                  </h3>
                </div>

                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
                    ৳ {product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-neutral-500 line-through tabular-nums">
                      ৳ {product.originalPrice.toLocaleString()}
                    </span>
                  )}
                  {product.originalPrice && (
                    <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded">
                      সাশ্রয় ৳{product.originalPrice - product.price}
                    </span>
                  )}
                </div>
              </div>

              {/* Official Store Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#08100c] border border-emerald-900/50">
                <div className="flex items-center gap-3">
                  <img
                    src={product.vendorLogo}
                    alt={product.vendor}
                    className="w-10 h-10 rounded-full object-cover border border-emerald-700/50"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{product.vendor}</span>
                      <span className="text-[10px] text-emerald-300 font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30">
                        Verified Seller
                      </span>
                    </div>
                    <span className="text-xs text-neutral-400">
                      দ্রুত উত্তর (১৫ মিনিটের মধ্যে) • নিরাপদ প্যাকেজিং
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onChatWithSeller(product);
                  }}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0e1914] hover:bg-emerald-950 text-emerald-300 border border-emerald-800/50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>সেলারের সাথে চ্যাট</span>
                </button>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                  পণ্যের বিবরণ
                </h4>
                <p className="text-sm text-neutral-200 leading-relaxed">{product.description}</p>
              </div>

              {/* Product Video Demo */}
              <div className="p-4 rounded-xl bg-[#08100c] border border-emerald-900/50 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      প্রোডাক্ট ভিডিও ডেমো
                    </h4>
                    <p className="text-[11px] text-neutral-400">
                      অর্ডার করার আগে প্রোডাক্টের আসল ভিডিও দেখে নিশ্চিত হয়ে নিন
                    </p>
                  </div>
                </div>

                <div className="relative w-full rounded-lg overflow-hidden bg-black aspect-video max-h-72 flex items-center justify-center border border-emerald-950">
                  <video
                    src={getProductVideo(product)}
                    controls
                    poster={product.image}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>ভিডিওতে যেমন দেখছেন ঠিক তেমন প্রোডাক্ট ডেলিভারি পাবেন</span>
                  </span>
                </div>
              </div>

              {/* 4 Guarantees Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
                    <Truck className="w-4 h-4 text-emerald-400" />
                    <span>ডেলিভারি সময়</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white">২৪-৪৮ ঘণ্টা</p>
                </div>

                <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>পেমেন্ট</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white">ক্যাশ / বিকাশ</p>
                </div>

                <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
                    <RefreshCw className="w-4 h-4 text-emerald-400" />
                    <span>রিটার্ন পলিসি</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white">৭ দিনে সহজ রিটার্ন</p>
                </div>

                <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
                    <Award className="w-4 h-4 text-emerald-400" />
                    <span>মানের নিশ্চয়তা</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white">১০০% অথেনটিক</p>
                </div>
              </div>

              {/* Purchase Bar */}
              <div className="p-4 rounded-xl bg-[#08100c] border border-emerald-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <span className="text-xs font-semibold text-neutral-300">পরিমাণ:</span>
                  <div className="flex items-center bg-[#0e1914] border border-emerald-900/60 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-1.5 text-neutral-300 hover:bg-emerald-950/70 cursor-pointer text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1.5 text-xs font-bold text-white min-w-8 text-center tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="px-3 py-1.5 text-neutral-300 hover:bg-emerald-950/70 cursor-pointer text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-neutral-400">
                    মোট:{' '}
                    <strong className="text-emerald-400 tabular-nums">
                      ৳{(product.price * quantity).toLocaleString()}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleAddToCartOnly}
                    className={`px-4 py-2.5 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border cursor-pointer ${
                      justAddedCart
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-[#0e1914] hover:bg-emerald-950 text-neutral-200 border-emerald-800/60'
                    }`}
                  >
                    {justAddedCart ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                    <span>{justAddedCart ? 'কার্টে যুক্ত হয়েছে' : 'কার্টে রাখুন'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowBuyNowModal(true)}
                    className="flex-1 sm:flex-initial px-6 py-2.5 rounded-lg font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Package className="w-4 h-4" />
                    <span>এখনই কিনুন (৳{(product.price * quantity).toLocaleString()})</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: CUSTOMER REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#08100c] rounded-xl border border-emerald-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-extrabold text-amber-400 tabular-nums">4.9</div>
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-300 mt-1">
                      মোট {product.reviewsCount + reviews.length} জন ভেরিফাইড ক্রেতার মতামত
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: `All (${reviews.length})` },
                    { id: '5star', label: '5 Star' },
                    { id: 'verified', label: 'Verified Only' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFilter(f.id as 'all' | '5star' | 'verified')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        selectedFilter === f.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0e1914] text-neutral-400 border border-emerald-900/50 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleAddReview}
                  className="p-4 bg-[#08100c] rounded-xl border border-emerald-800/50 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-white">আপনার মতামত ও রেটিং দিন:</p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewReviewRating(star)}
                          className="p-0.5 cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= newReviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-neutral-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="আপনার নাম"
                      value={newReviewAuthor}
                      onChange={(e) => setNewReviewAuthor(e.target.value)}
                      className="sm:col-span-1 px-3 py-2 bg-[#0c1712] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="প্রোডাক্টটি কেমন লেগেছে? আপনার অভিজ্ঞতা লিখুন..."
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 bg-[#0c1712] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-3.5 py-1.5 text-xs font-medium text-neutral-400 hover:text-white cursor-pointer"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>রিভিউ পোস্ট করুন</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#08100c] border border-emerald-900/50 text-xs space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.avatar}
                            alt={rev.author}
                            className="w-8 h-8 rounded-full object-cover border border-emerald-800/50"
                          />
                          <div>
                            <span className="font-semibold text-white text-xs block leading-tight">
                              {rev.author}
                            </span>
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rev.rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-neutral-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-neutral-400">
                          <span className="text-emerald-400 flex items-center gap-0.5 font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified
                          </span>
                          <span>• {rev.date}</span>
                        </div>
                      </div>

                      <p className="text-neutral-300 leading-relaxed text-xs pt-1">{rev.comment}</p>
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-emerald-950/80">
                      <button
                        type="button"
                        onClick={() => handleLikeReview(rev.id)}
                        className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                          rev.userLiked
                            ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                            : 'text-neutral-400 hover:text-white bg-[#0e1914]'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>Helpful ({rev.likes})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BUY NOW CHECKOUT MODAL */}
      {showBuyNowModal && (
        <div className="fixed inset-0 z-60 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#0c1712] border border-emerald-700/60 text-neutral-100 w-full max-w-xl rounded-xl p-5 sm:p-6 shadow-2xl my-auto">
            {!orderConfirmed ? (
              <>
                <div className="flex items-center justify-between pb-3.5 border-b border-emerald-900/50 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">অর্ডার কনফার্ম করুন</h3>
                      <p className="text-[11px] text-neutral-400">
                        ঠিকানা ও পেমেন্ট পদ্ধতি নির্বাচন করে অর্ডার সম্পন্ন করুন
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowBuyNowModal(false)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Selected Product Mini Summary */}
                <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50 flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-12 h-12 rounded-lg object-cover border border-emerald-900/60 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{product.title}</h4>
                      <p className="text-[11px] text-neutral-400">
                        পরিমাণ: <strong className="text-white">{quantity} টি</strong> • রেট: ৳{product.price}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-emerald-400 tabular-nums">
                      ৳{finalTotal.toLocaleString()}
                    </div>
                    <span className="text-[10px] text-neutral-400">
                      {deliveryCharge === 0 ? 'ডেলিভারি: ফ্রি' : `ডেলিভারি: ৳${deliveryCharge}`}
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <div className="mb-3 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                <form onSubmit={handleConfirmOrder} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                        <span>আপনার নাম *</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: মোঃ সাব্বির আহমেদ"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>মোবাইল নম্বর *</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="017XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-emerald-400" />
                        <span>বিভাগ (Division) *</span>
                      </label>
                      <select
                        value={formData.division}
                        onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                      >
                        {BD_DIVISIONS.map((div) => (
                          <option key={div} value={div} className="bg-[#0c1712]">
                            {div}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>জেলা (District) *</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: ঢাকা, সিলেট, কুমিল্লা"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>থানা / উপজেলা *</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: মিরপুর, সাভার"
                        value={formData.thana}
                        onChange={(e) => setFormData({ ...formData, thana: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                        <Home className="w-3.5 h-3.5 text-emerald-400" />
                        <span>ইউনিয়ন / ওয়ার্ড</span>
                      </label>
                      <input
                        type="text"
                        placeholder="ইউনিয়ন বা ওয়ার্ড নং"
                        value={formData.union}
                        onChange={(e) => setFormData({ ...formData, union: e.target.value })}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                      <Home className="w-3.5 h-3.5 text-emerald-400" />
                      <span>গ্রাম / মহল্লা / বাসা ও রোড নং *</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: বাড়ি ১২, রোড ৪, মিরপুর ১০"
                      value={formData.village}
                      onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                      className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Promo Code */}
                  <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-neutral-300 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-emerald-400" />
                        <span>কুপন / প্রোমো কোড (ঐচ্ছিক)</span>
                      </span>
                      <div className="flex items-center gap-2 text-[10px]">
                        <button
                          type="button"
                          onClick={() => handleApplyPromo('GREEN10')}
                          className="text-emerald-400 font-semibold hover:underline cursor-pointer"
                        >
                          GREEN10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyPromo('WELCOME50')}
                          className="text-emerald-400 font-semibold hover:underline cursor-pointer"
                        >
                          WELCOME50
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="কুপন কোড দিন..."
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-[#0c1712] border border-emerald-900/60 rounded-lg text-xs text-white font-mono uppercase focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        প্রয়োগ
                      </button>
                    </div>
                    {promoFeedback && (
                      <p className={`text-[11px] ${promoFeedback.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {promoFeedback.text}
                      </p>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div className="p-3 rounded-lg bg-[#08100c] border border-emerald-900/50 space-y-2.5">
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-semibold text-neutral-200">
                        পেমেন্ট মেথড নির্বাচন করুন
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'cash_on_delivery', label: 'Cash on Delivery' },
                          { id: 'bkash', label: 'bKash' },
                          { id: 'nagad', label: 'Nagad' },
                          { id: 'rocket', label: 'Rocket' },
                        ] as { id: PaymentMethodType; label: string }[]
                      ).map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, paymentMethod: pm.id })}
                          className={`py-2 px-2 rounded-lg border text-xs font-semibold text-center transition-colors cursor-pointer ${
                            formData.paymentMethod === pm.id
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                              : 'bg-[#0e1914] border-emerald-900/50 text-neutral-300 hover:border-emerald-700/60'
                          }`}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>

                    {formData.paymentMethod !== 'cash_on_delivery' && (
                      <div className="p-2.5 rounded-lg bg-[#0d1813] border border-emerald-500/35 space-y-2">
                        <p className="text-[11px] text-neutral-300">
                          আমাদের <strong className="text-emerald-400 uppercase">{formData.paymentMethod}</strong> নম্বরে{' '}
                          <strong className="text-white tabular-nums">৳{finalTotal.toLocaleString()}</strong> সেন্ড মানি করুন:{' '}
                          <span className="font-mono font-bold text-emerald-300 select-all">
                            {MERCHANT_WALLET_NUMBER}
                          </span>
                        </p>
                        <div className="flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                          <input
                            type="text"
                            required
                            placeholder="Transaction ID লিখুন (যেমন: 9K7A2B1C)"
                            value={formData.trxId}
                            onChange={(e) => setFormData({ ...formData, trxId: e.target.value })}
                            className="w-full px-3 py-1.5 bg-[#08100c] border border-emerald-900/60 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-emerald-900/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-neutral-400 block">
                        পরিশোধযোগ্য মোট (ডেলিভারি {deliveryCharge === 0 ? 'ফ্রি' : `৳${deliveryCharge}`}
                        {discountAmount > 0 ? `, ছাড় -৳${discountAmount}` : ''})
                      </span>
                      <span className="text-lg font-extrabold text-emerald-400 tabular-nums">
                        ৳{finalTotal.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowBuyNowModal(false)}
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-neutral-400 hover:text-white hover:bg-emerald-950/70 cursor-pointer"
                      >
                        বাতিল
                      </button>

                      <button
                        type="submit"
                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>অর্ডার কনফার্ম করুন</span>
                      </button>
                    </div>
                  </div>
                </form>
              </>
            ) : (
              <div className="py-5 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/35">
                  <CheckCircle className="w-8 h-8" />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">
                    অভিনন্দন! আপনার অর্ডার সফলভাবে সম্পন্ন হয়েছে
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    অর্ডার ট্র্যাকিং আইডি:{' '}
                    <span className="font-mono text-emerald-400 font-bold">
                      {generatedOrderNumber}
                    </span>
                  </p>
                </div>

                <div className="bg-[#08100c] border border-emerald-900/50 rounded-xl p-4 text-left text-xs space-y-2 max-w-md mx-auto">
                  <div className="flex justify-between pb-1.5 border-b border-emerald-950">
                    <span className="text-neutral-400">প্রোডাক্ট:</span>
                    <span className="font-semibold text-white">
                      {product.title} ({quantity} টি)
                    </span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-emerald-950">
                    <span className="text-neutral-400">প্রাপক:</span>
                    <span className="font-semibold text-white">
                      {formData.fullName} ({formData.phone})
                    </span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-emerald-950">
                    <span className="text-neutral-400">ঠিকানা:</span>
                    <span className="font-medium text-emerald-300 text-right max-w-[220px]">
                      {formData.village}, {formData.union ? formData.union + ', ' : ''}
                      {formData.thana}, {formData.district}, {formData.division.split(' ')[0]}
                    </span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-emerald-950">
                    <span className="text-neutral-400">পেমেন্ট:</span>
                    <span className="font-semibold text-white">
                      {formData.paymentMethod === 'cash_on_delivery'
                        ? 'Cash on Delivery'
                        : `${formData.paymentMethod.toUpperCase()} (${formData.trxId})`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-neutral-300 font-medium">সর্বমোট মূল্য:</span>
                    <span className="font-bold text-emerald-400 text-sm tabular-nums">
                      ৳{finalTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  {confirmedInvoice && (
                    <button
                      type="button"
                      onClick={() => setShowInvoiceModal(true)}
                      className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>ইনভয়েস / ক্যাশ মেমো</span>
                    </button>
                  )}

                  {onOpenTracking && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowBuyNowModal(false);
                        onClose();
                        onOpenTracking();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#0e1914] hover:bg-emerald-950 text-emerald-300 border border-emerald-700/50 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      <span>অর্ডার ট্র্যাক করুন</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setShowBuyNowModal(false);
                      onClose();
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
                  >
                    মার্কেটপ্লেসে ফিরুন
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <InvoiceModal
          invoice={confirmedInvoice}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
};
