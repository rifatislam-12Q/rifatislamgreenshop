import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  Package,
  Radio,
  Tag,
  Handshake,
  CreditCard,
  MessageSquare,
  ExternalLink,
  Clock,
  PlusCircle,
  Search,
} from 'lucide-react';
import { AppNotification, SidebarTab } from '../../types';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearAll: () => void;
  onNavigateTab: (tab: SidebarTab) => void;
  onAddTestNotification: (presetType?: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  onNavigateTab,
  onAddTestNotification,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filterType === 'unread' && item.read) return false;
    if (filterType === 'orders' && item.type !== 'order') return false;
    if (filterType === 'products' && item.type !== 'product') return false;
    if (filterType === 'deals' && item.type !== 'deal' && item.type !== 'live') return false;
    if (filterType === 'messages' && item.type !== 'chat') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getNotificationIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'order':
        return <Package className="w-4 h-4 text-emerald-400" />;
      case 'live':
        return <Radio className="w-4 h-4 text-rose-400" />;
      case 'product':
        return <Tag className="w-4 h-4 text-sky-400" />;
      case 'deal':
        return <Handshake className="w-4 h-4 text-amber-400" />;
      case 'payment':
        return <CreditCard className="w-4 h-4 text-purple-400" />;
      case 'chat':
        return <MessageSquare className="w-4 h-4 text-teal-400" />;
      default:
        return <Bell className="w-4 h-4 text-neutral-400" />;
    }
  };

  const getNotificationBadgeColor = (type: AppNotification['type']) => {
    switch (type) {
      case 'order':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'live':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      case 'product':
        return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      case 'deal':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'payment':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      case 'chat':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      default:
        return 'bg-[#08100c] text-neutral-400 border-emerald-900/50';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Top Header Card */}
      <div className="bg-[#0e1914]/90 border border-emerald-900/50 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  নোটিফিকেশন সেন্টার
                </h1>
                {unreadCount > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 tabular-nums">
                    {unreadCount} নতুন
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                আপনার অর্ডার, নতুন প্রোডাক্ট, লাইভ বাজার ও মেসেজের সমস্ত আপডেট
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08100c] hover:bg-emerald-950/70 text-xs font-medium text-neutral-200 border border-emerald-900/60 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-emerald-400" />
                <span>সব পড়া হয়েছে</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onAddTestNotification()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>টেস্ট নোটিফিকেশন</span>
            </button>

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08100c] hover:bg-rose-950/40 text-rose-400 border border-emerald-900/60 hover:border-rose-500/40 text-xs font-medium transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>সব মুছুন</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-4 pt-4 border-t border-emerald-900/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
            {[
              { id: 'all', label: `সকল (${notifications.length})` },
              { id: 'unread', label: `অপঠিত (${unreadCount})` },
              { id: 'orders', label: 'অর্ডার ও ডেলিভারি' },
              { id: 'products', label: 'প্রোডাক্ট পোস্ট' },
              { id: 'deals', label: 'ডিল ও লাইভ' },
              { id: 'messages', label: 'মেসেজ' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#08100c] text-neutral-400 hover:text-white border border-emerald-900/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নোটিফিকেশন খুঁজুন..."
              className="w-full text-xs pl-8 pr-3 py-1.5 bg-[#08100c] border border-emerald-900/60 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((item) => {
            const isUnread = !item.read;

            return (
              <div
                key={item.id}
                id={`notification-item-${item.id}`}
                className={`rounded-xl p-4 sm:p-5 transition-colors border ${
                  isUnread
                    ? 'bg-[#0e1914]/95 border-l-4 border-l-emerald-500 border-t-emerald-900/50 border-r-emerald-900/50 border-b-emerald-900/50'
                    : 'bg-[#0b1410]/85 border-emerald-950/80 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${getNotificationBadgeColor(
                        item.type
                      )}`}
                    >
                      {getNotificationIcon(item.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                          {item.type}
                        </span>

                        {isUnread && (
                          <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-500/30">
                            নতুন
                          </span>
                        )}

                        <span className="text-[11px] text-neutral-500 flex items-center gap-1 ml-auto">
                          <Clock className="w-3 h-3" />
                          {item.timestamp}
                        </span>
                      </div>

                      <h3
                        className={`text-sm font-semibold leading-snug ${
                          isUnread ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        {item.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {item.linkTab && (
                          <button
                            type="button"
                            onClick={() => {
                              onMarkAsRead(item.id);
                              onNavigateTab(item.linkTab!);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span>{item.actionLabel || 'বিস্তারিত দেখুন'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onMarkAsRead(item.id)}
                          className={`text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            isUnread
                              ? 'bg-[#08100c] text-neutral-300 hover:text-white border border-emerald-900/50'
                              : 'text-neutral-500'
                          }`}
                        >
                          {isUnread ? 'পড়া হয়েছে চিহ্নিত করুন' : 'পড়া হয়েছে'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteNotification(item.id)}
                    className="p-1.5 text-neutral-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="মুছে ফেলুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-14 text-center bg-[#0e1914]/90 rounded-xl border border-emerald-900/50 p-8">
            <div className="w-12 h-12 rounded-xl bg-[#08100c] border border-emerald-900/50 flex items-center justify-center mx-auto mb-3 text-neutral-400">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">
              {searchQuery ? 'কোনো ফলাফল পাওয়া যায়নি' : 'কোনো নোটিফিকেশন নেই'}
            </h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto mb-4">
              {searchQuery
                ? 'আপনার সার্চ কুয়েরির সাথে মিল পাওয়া কোনো নোটিফিকেশন নেই।'
                : 'সব নোটিফিকেশন পড়া হয়ে গেছে। নতুন কোনো অর্ডার বা আপডেট এলে এখানে দেখাবে।'}
            </p>
            <div className="flex items-center justify-center gap-2.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3.5 py-2 bg-[#08100c] text-neutral-300 hover:text-white border border-emerald-900/50 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  সার্চ মুছুন
                </button>
              )}
              <button
                type="button"
                onClick={() => onAddTestNotification()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>টেস্ট নোটিফিকেশন তৈরি করুন</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Test Controls */}
      <div className="p-4 rounded-xl bg-[#0e1914]/90 border border-emerald-900/50 text-xs text-neutral-400">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-white">কুইক নোটিফিকেশন টেস্ট</span>
          <span className="text-[11px] text-emerald-400 font-medium">অটো-সিঙ্ক চালু</span>
        </div>
        <p className="text-[11px] text-neutral-400 mb-3">
          অর্ডার, নতুন পণ্য, লাইভ বাজার বা মেসেজের এলার্ট কেমন দেখায় তা নিচের বাটনগুলো দিয়ে পরীক্ষা করতে পারেন:
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAddTestNotification('order')}
            className="px-3 py-1.5 bg-[#08100c] hover:bg-emerald-950/70 text-neutral-200 border border-emerald-900/60 rounded-lg text-[11px] font-medium cursor-pointer"
          >
            + অর্ডার নোটিফিকেশন
          </button>
          <button
            type="button"
            onClick={() => onAddTestNotification('product')}
            className="px-3 py-1.5 bg-[#08100c] hover:bg-emerald-950/70 text-neutral-200 border border-emerald-900/60 rounded-lg text-[11px] font-medium cursor-pointer"
          >
            + প্রোডাক্ট পোস্ট
          </button>
          <button
            type="button"
            onClick={() => onAddTestNotification('live')}
            className="px-3 py-1.5 bg-[#08100c] hover:bg-emerald-950/70 text-neutral-200 border border-emerald-900/60 rounded-lg text-[11px] font-medium cursor-pointer"
          >
            + লাইভ বাজার এলার্ট
          </button>
          <button
            type="button"
            onClick={() => onAddTestNotification('chat')}
            className="px-3 py-1.5 bg-[#08100c] hover:bg-emerald-950/70 text-neutral-200 border border-emerald-900/60 rounded-lg text-[11px] font-medium cursor-pointer"
          >
            + কাস্টমার মেসেজ
          </button>
        </div>
      </div>
    </div>
  );
};
