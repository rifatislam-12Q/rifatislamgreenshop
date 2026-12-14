import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  AlertTriangle,
  Headphones,
  CheckCircle2,
  Phone,
  MessageCircle,
  Mail,
  ChevronRight,
  Send,
  Save,
  ArrowLeft,
} from 'lucide-react';

interface QuickMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSection?: 'settings' | 'report' | 'customer_service';
}

interface SavedTicket {
  id: string;
  type: string;
  orderNo?: string;
  detail: string;
  date: string;
}

export const QuickMenuModal: React.FC<QuickMenuModalProps> = ({
  isOpen,
  onClose,
  defaultSection = 'settings',
}) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'report' | 'customer_service'>(
    defaultSection
  );

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultSection);
    }
  }, [isOpen, defaultSection]);

  const [language, setLanguage] = useState<'bn' | 'en'>(() => {
    try {
      const saved = localStorage.getItem('greenshop_settings_v1');
      if (saved) return JSON.parse(saved).language || 'bn';
    } catch {
      // fallback
    }
    return 'bn';
  });
  const [currency, setCurrency] = useState<'bdt' | 'usd'>(() => {
    try {
      const saved = localStorage.getItem('greenshop_settings_v1');
      if (saved) return JSON.parse(saved).currency || 'bdt';
    } catch {
      // fallback
    }
    return 'bdt';
  });
  const [orderNotifs, setOrderNotifs] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('greenshop_settings_v1');
      if (saved) return JSON.parse(saved).orderNotifs ?? true;
    } catch {
      // fallback
    }
    return true;
  });
  const [promoSms, setPromoSms] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('greenshop_settings_v1');
      if (saved) return JSON.parse(saved).promoSms ?? false;
    } catch {
      // fallback
    }
    return false;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('greenshop_settings_v1');
      if (saved) return JSON.parse(saved).soundEnabled ?? true;
    } catch {
      // fallback
    }
    return true;
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [reportType, setReportType] = useState('fake_product');
  const [reportOrderNo, setReportOrderNo] = useState('');
  const [reportText, setReportText] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportTicketId, setReportTicketId] = useState('');
  const [savedTickets, setSavedTickets] = useState<SavedTicket[]>(() => {
    try {
      const saved = localStorage.getItem('greenshop_report_tickets_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  const [supportMessage, setSupportMessage] = useState('');
  const [supportMessageSent, setSupportMessageSent] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        'greenshop_settings_v1',
        JSON.stringify({ language, currency, orderNotifs, promoSms, soundEnabled })
      );
    } catch {
      // ignore
    }
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;

    const ticket = `REP-${Math.floor(100000 + Math.random() * 900000)}`;
    setReportTicketId(ticket);
    setReportSubmitted(true);
    const nextTickets: SavedTicket[] = [
      {
        id: ticket,
        type: reportType,
        orderNo: reportOrderNo.trim() || undefined,
        detail: reportText.trim(),
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      },
      ...savedTickets,
    ].slice(0, 10);
    setSavedTickets(nextTickets);
    try {
      localStorage.setItem('greenshop_report_tickets_v1', JSON.stringify(nextTickets));
    } catch {
      // ignore
    }
  };

  const handleSendSupportMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportMessageSent(true);
    setTimeout(() => {
      setSupportMessage('');
      setSupportMessageSent(false);
    }, 3500);
  };

  const faqs = [
    {
      q: 'অর্ডার করার কতদিনের মধ্যে ডেলিভারি পাবো?',
      a: 'ঢাকা সিটির মধ্যে ২৪ থেকে ৪৮ ঘণ্টার মধ্যে এবং ঢাকার বাইরে সর্বোচ্চ ৭২ ঘণ্টার মধ্যে সারাদেশে ডেলিভারি সম্পন্ন হয়।',
    },
    {
      q: 'পণ্য পছন্দ না হলে কীভাবে রিটার্ন বা রিফান্ড পাবো?',
      a: 'পণ্য পাওয়ার পর ৭ দিনের মধ্যে আমাদের কাস্টমার সার্ভিসে জানালে পণ্য রিটার্ন নিয়ে পুরো মূল্য বিকাশ বা ব্যাংকের মাধ্যমে ফেরত দেওয়া হয়।',
    },
    {
      q: 'ক্যাশ অন ডেলিভারিতে চেক করে টাকা দেওয়া যাবে?',
      a: 'হ্যাঁ, ডেলিভারি ম্যানের সামনে প্যাকেট খুলে চেক করে আপনি পণ্য বুঝে নিয়ে টাকা পরিশোধ করতে পারবেন।',
    },
  ];

  const menuColumns: {
    id: 'settings' | 'report' | 'customer_service';
    title: string;
    subtitle: string;
    icon: React.ElementType;
  }[] = [
    {
      id: 'settings',
      title: 'সেটিংস',
      subtitle: 'ভাষা, কারেন্সি ও নোটিফিকেশন',
      icon: Settings,
    },
    {
      id: 'report',
      title: 'রিপোর্ট',
      subtitle: 'পণ্য বা সেলার সম্পর্কে অভিযোগ',
      icon: AlertTriangle,
    },
    {
      id: 'customer_service',
      title: 'কাস্টমার সার্ভিস',
      subtitle: 'হেল্পলাইন, মেসেজ ও প্রশ্নোত্তর',
      icon: Headphones,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-[2px]">
      <div className="relative w-full max-w-4xl bg-[#0c1712] border border-emerald-800/60 rounded-xl overflow-hidden shadow-2xl text-neutral-100 flex flex-col max-h-[90vh]">
        {/* Top Bar with Back Button */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-emerald-900/50 bg-[#09120d] shrink-0">
          <div className="flex items-center gap-3">
            <button
              id="back-from-settings-btn"
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-[#112019] hover:bg-emerald-900/60 text-neutral-200 hover:text-white border border-emerald-800/50 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="ব্যাকে যান (Back)"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="h-5 w-px bg-emerald-900/60 hidden sm:block" />

            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                অ্যাকাউন্ট ও সহায়তা কেন্দ্র
              </h2>
              <p className="text-[11px] text-neutral-400">
                GreenShop সেটিংস, রিপোর্ট ও কাস্টমার সার্ভিস
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 transition-colors cursor-pointer"
            title="বন্ধ করুন (Close)"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body: Vertical Column Navigation + Active Content Panel */}
        <div className="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {/* Vertical Column Navigation (Always stacked vertically) */}
          <nav
            aria-label="Settings and Support Sections"
            className="w-full md:w-64 shrink-0 bg-[#08100c] border-b md:border-b-0 md:border-r border-emerald-900/50 p-3 sm:p-4 flex flex-col gap-1.5"
          >
            <p className="px-2.5 pb-1 text-[11px] font-semibold text-emerald-400/80">
              মেনু নির্বাচন করুন
            </p>
            {menuColumns.map((col) => {
              const Icon = col.icon;
              const isActive = activeTab === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveTab(col.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'text-neutral-300 hover:bg-emerald-950/50 hover:text-white border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-emerald-400' : 'text-neutral-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight truncate">
                        {col.title}
                      </span>
                      <span className="block text-[11px] text-neutral-400 truncate mt-0.5">
                        {col.subtitle}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-neutral-500'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right Content Panel */}
          <div className="flex-1 md:overflow-y-auto p-5 sm:p-6 bg-[#0c1712]">
            {/* SECTION 1: SETTINGS */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">সেটিংস (Settings)</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    আপনার পছন্দ অনুযায়ী ভাষা, মুদ্রা ও নোটিফিকেশন নির্ধারণ করুন।
                  </p>
                </div>

                <div className="pt-4 border-t border-emerald-900/50 space-y-4">
                  <h4 className="text-sm font-semibold text-neutral-200">ভাষা ও কারেন্সি</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1.5">
                        ভাষা নির্বাচন করুন
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as 'bn' | 'en')}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="bn">বাংলা (Bengali)</option>
                        <option value="en">English</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-neutral-300 block mb-1.5">
                        কারেন্সি (Currency)
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as 'bdt' | 'usd')}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="bdt">৳ BDT (বাংলাদেশি টাকা)</option>
                        <option value="usd">$ USD (US Dollar)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-emerald-900/50 space-y-3">
                  <h4 className="text-sm font-semibold text-neutral-200">নোটিফিকেশন ও অ্যালার্ট</h4>

                  <div className="divide-y divide-emerald-950/80 border border-emerald-900/50 rounded-lg bg-[#08100c]/70">
                    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer hover:bg-emerald-950/40 transition-colors">
                      <div>
                        <span className="text-sm font-medium text-neutral-100 block">
                          অর্ডার স্ট্যাটাস আপডেট নোটিফিকেশন
                        </span>
                        <span className="text-xs text-neutral-400">
                          ডেলিভারি এবং ট্র্যাকিং সংক্রান্ত রিয়েলটাইম মেসেজ
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={orderNotifs}
                        onChange={(e) => setOrderNotifs(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer hover:bg-emerald-950/40 transition-colors">
                      <div>
                        <span className="text-sm font-medium text-neutral-100 block">
                          অফার ও ডিসকাউন্ট এসএমএস
                        </span>
                        <span className="text-xs text-neutral-400">
                          সাপ্তাহিক স্পেশাল ডিসকাউন্ট ও কুপন অ্যালার্ট
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={promoSms}
                        onChange={(e) => setPromoSms(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                      />
                    </label>

                    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer hover:bg-emerald-950/40 transition-colors">
                      <div>
                        <span className="text-sm font-medium text-neutral-100 block">
                          সাউন্ড ও ক্লিক ইফেক্টস
                        </span>
                        <span className="text-xs text-neutral-400">
                          কার্ট ও বাটনে চাপ দিলে হালকা সাউন্ড প্লে হবে
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={soundEnabled}
                        onChange={(e) => setSoundEnabled(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {settingsSaved ? (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>সেটিংস সফলভাবে সংরক্ষিত হয়েছে</span>
                    </span>
                  ) : (
                    <span className="text-xs text-neutral-400">
                      পরিবর্তনগুলো আপনার ব্রাউজারে সংরক্ষিত থাকবে
                    </span>
                  )}

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 bg-[#08100c] hover:bg-emerald-950/70 text-neutral-200 font-semibold text-xs rounded-lg border border-emerald-900/60 flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>সেভ করুন</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* SECTION 2: REPORT */}
            {activeTab === 'report' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white">রিপোর্ট করুন (Report)</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    নকল পণ্য, ডেলিভারি সমস্যা বা সেলারের অনিয়ম জানাতে ফর্মটি পূরণ করুন। ২৪ ঘণ্টার মধ্যে ব্যবস্থা নেওয়া হবে।
                  </p>
                </div>

                {!reportSubmitted ? (
                  <form
                    onSubmit={handleReportSubmit}
                    className="pt-4 border-t border-emerald-900/50 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                          রিপোর্টের ধরন *
                        </label>
                        <select
                          value={reportType}
                          onChange={(e) => setReportType(e.target.value)}
                          className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="fake_product">নকল বা ভেজাল পণ্য</option>
                          <option value="seller_fraud">সেলার যোগাযোগ করছে না বা প্রতারণা</option>
                          <option value="damaged_item">ভাঙা বা নষ্ট পণ্য ডেলিভারি</option>
                          <option value="payment_issue">বিকাশ বা পেমেন্ট সংক্রান্ত সমস্যা</option>
                          <option value="technical_bug">ওয়েবসাইটে টেকনিক্যাল ত্রুটি</option>
                          <option value="other">অন্যান্য সমস্যা</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                          অর্ডার নম্বর বা সেলারের নাম (ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: #GS-849201 বা Green Valley"
                          value={reportOrderNo}
                          onChange={(e) => setReportOrderNo(e.target.value)}
                          className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                        সমস্যার বিস্তারিত বিবরণ *
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="কী সমস্যা হয়েছে স্পষ্ট করে লিখুন..."
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>রিপোর্ট জমা দিন</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="py-6 text-center space-y-3 border-t border-emerald-900/50">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/35">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">
                        আপনার রিপোর্ট গ্রহণ করা হয়েছে
                      </h4>
                      <p className="text-xs text-neutral-300 mt-1">
                        টিকিট নম্বর:{' '}
                        <span className="font-mono font-bold text-emerald-400">
                          {reportTicketId}
                        </span>
                      </p>
                      <p className="text-xs text-neutral-400 mt-1.5 max-w-sm mx-auto">
                        আমাদের সাপোর্ট টিম বিষয়টি যাচাই করে দ্রুত ব্যবস্থা নেবে।
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setReportSubmitted(false);
                        setReportText('');
                        setReportOrderNo('');
                      }}
                      className="px-4 py-2 bg-[#112019] hover:bg-emerald-950 text-neutral-200 border border-emerald-800/50 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                    >
                      আরেকটি রিপোর্ট করুন
                    </button>
                  </div>
                )}

                {savedTickets.length > 0 && (
                  <div className="pt-4 border-t border-emerald-900/50 space-y-2">
                    <p className="text-xs font-semibold text-neutral-300">
                      পূর্বের জমাকৃত রিপোর্টসমূহ ({savedTickets.length})
                    </p>
                    <div className="divide-y divide-emerald-950/80 border border-emerald-900/50 rounded-lg max-h-36 overflow-y-auto bg-[#08100c]">
                      {savedTickets.map((t) => (
                        <div
                          key={t.id}
                          className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-emerald-400">#{t.id}</span>
                            {t.orderNo && (
                              <span className="text-neutral-400 ml-1.5">· {t.orderNo}</span>
                            )}
                            <p className="text-neutral-300 truncate mt-0.5">{t.detail}</p>
                          </div>
                          <span className="text-[11px] text-neutral-500 shrink-0">{t.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 3: CUSTOMER SERVICE */}
            {activeTab === 'customer_service' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">
                    কাস্টমার সার্ভিস (Customer Service)
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    যেকোনো অর্ডার, ডেলিভারি বা রিফান্ড সহায়তার জন্য সরাসরি আমাদের সাথে যোগাযোগ করুন।
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-emerald-900/50">
                  <a
                    href="tel:+8801712987654"
                    className="p-3.5 rounded-lg bg-[#08100c] hover:bg-emerald-950/60 border border-emerald-900/50 hover:border-emerald-500/45 transition-all block"
                  >
                    <Phone className="w-4 h-4 text-emerald-400 mb-2" />
                    <span className="text-[11px] text-neutral-400 block">২৪/৭ হটলাইন</span>
                    <span className="text-sm font-bold text-white tabular-nums">
                      01712-987654
                    </span>
                  </a>

                  <a
                    href="https://wa.me/8801712987654"
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-lg bg-[#08100c] hover:bg-emerald-950/60 border border-emerald-900/50 hover:border-emerald-500/45 transition-all block"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400 mb-2" />
                    <span className="text-[11px] text-neutral-400 block">হোয়াটসঅ্যাপ</span>
                    <span className="text-sm font-bold text-white">তাৎক্ষণিক চ্যাট</span>
                  </a>

                  <a
                    href="mailto:support@greenshop.com"
                    className="p-3.5 rounded-lg bg-[#08100c] hover:bg-emerald-950/60 border border-emerald-900/50 hover:border-emerald-500/45 transition-all block"
                  >
                    <Mail className="w-4 h-4 text-emerald-400 mb-2" />
                    <span className="text-[11px] text-neutral-400 block">অফিসিয়াল ইমেইল</span>
                    <span className="text-sm font-bold text-white truncate block">
                      support@greenshop.com
                    </span>
                  </a>
                </div>

                <div className="pt-4 border-t border-emerald-900/50 space-y-2.5">
                  <h4 className="text-sm font-semibold text-neutral-200">সরাসরি বার্তা পাঠান</h4>

                  {supportMessageSent ? (
                    <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs flex items-center gap-2 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        ধন্যবাদ! আপনার বার্তাটি সাপোর্ট টিমে পৌঁছেছে। শীঘ্রই উত্তর দেওয়া হবে।
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleSendSupportMessage} className="space-y-2.5">
                      <textarea
                        rows={2}
                        required
                        placeholder="আপনার প্রশ্ন বা সাহায্যের বিবরণ লিখুন..."
                        value={supportMessage}
                        onChange={(e) => setSupportMessage(e.target.value)}
                        className="w-full px-3 py-2 bg-[#08100c] border border-emerald-900/60 rounded-lg text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>বার্তা পাঠান</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="pt-4 border-t border-emerald-900/50 space-y-2">
                  <h4 className="text-sm font-semibold text-neutral-200">সাধারণ প্রশ্নোত্তর</h4>

                  <div className="divide-y divide-emerald-950/80 border border-emerald-900/50 rounded-lg overflow-hidden bg-[#08100c]">
                    {faqs.map((faq, idx) => (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                          className="w-full px-4 py-3 text-left text-xs sm:text-sm font-medium text-neutral-100 hover:bg-emerald-950/50 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <span>{faq.q}</span>
                          <ChevronRight
                            className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                              activeFaq === idx ? 'rotate-90 text-emerald-400' : ''
                            }`}
                          />
                        </button>
                        {activeFaq === idx && (
                          <div className="px-4 pb-3 text-xs text-neutral-300 leading-relaxed bg-[#0c1712] pt-2 border-t border-emerald-950/80">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
