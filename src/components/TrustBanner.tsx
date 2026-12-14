import React, { useState } from 'react';
import { Truck, ShieldCheck, RefreshCw, PhoneCall, X } from 'lucide-react';

export const TrustBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(() => {
    try {
      return localStorage.getItem('greenshop_trust_dismissed') !== 'true';
    } catch {
      return true;
    }
  });

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem('greenshop_trust_dismissed', 'true');
    } catch {
      // fallback
    }
  };

  if (!isVisible) return null;

  return (
    <div className="mb-4 bg-[#0d1914]/85 backdrop-blur-xs border border-emerald-900/50 rounded-xl px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 flex-1">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-emerald-950/60 transition-colors">
            <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-neutral-100 text-xs leading-tight truncate">
                ক্যাশ অন ডেলিভারি
              </p>
              <p className="text-[11px] text-neutral-400 truncate">পণ্য হাতে পেয়ে মূল্য দিন</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-emerald-950/60 transition-colors">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-neutral-100 text-xs leading-tight truncate">
                ১০০% খাঁটি অর্গানিক
              </p>
              <p className="text-[11px] text-neutral-400 truncate">যাচাইকৃত স্থানীয় উৎপাদক</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-emerald-950/60 transition-colors">
            <RefreshCw className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-neutral-100 text-xs leading-tight truncate">
                ৭ দিনের সহজ রিটার্ন
              </p>
              <p className="text-[11px] text-neutral-400 truncate">রিফান্ড ও রিপ্লেসমেন্ট সুবিধা</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-emerald-950/60 transition-colors">
            <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-neutral-100 text-xs leading-tight truncate">
                হটলাইন সাপোর্ট
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold tabular-nums">
                01712-987654
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-md text-neutral-500 hover:text-neutral-200 hover:bg-emerald-950/70 transition-colors shrink-0 cursor-pointer"
          title="বন্ধ করুন"
          aria-label="Dismiss service guarantees"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
