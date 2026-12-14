import React from 'react';
import {
  ShoppingBag,
  User,
  LayoutDashboard,
  Radio,
  Store,
  Film,
  Handshake,
  TrendingUp,
  MessageSquare,
  Bell,
  Settings,
  X,
} from 'lucide-react';
import { SidebarTab } from '../types';

interface SidebarProps {
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  unreadChatCount?: number;
  unreadNotificationCount?: number;
  onOpenSettings?: (section?: 'settings' | 'report' | 'customer_service') => void;
}

interface NavItem {
  id: SidebarTab;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeClass?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpenMobile,
  onCloseMobile,
  unreadChatCount = 2,
  unreadNotificationCount = 0,
  onOpenSettings,
}) => {
  const navItems: NavItem[] = [
    { id: 'home', label: 'Marketplace', icon: ShoppingBag },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'live-bazar',
      label: 'Live Bazar',
      icon: Radio,
      badge: 'LIVE',
      badgeClass: 'text-rose-300 bg-rose-500/20 border border-rose-500/30 font-bold',
    },
    { id: 'local-market', label: 'Local Market', icon: Store },
    { id: 'video', label: 'Video Reels', icon: Film },
    { id: 'business-deal', label: 'Business Deal', icon: Handshake },
    { id: 'tracking', label: 'Order Tracking', icon: TrendingUp },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationCount > 0 ? unreadNotificationCount : undefined,
      badgeClass: 'bg-rose-600 text-white font-bold',
    },
    {
      id: 'chat',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadChatCount > 0 ? unreadChatCount : undefined,
      badgeClass: 'bg-emerald-600 text-white font-bold',
    },
  ];

  const handleItemClick = (id: SidebarTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-10 h-screen lg:h-[calc(100vh-64px)] w-60 bg-[#09120d]/95 backdrop-blur-md border-r border-emerald-900/45 flex flex-col transition-transform duration-200 ease-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between px-4 h-14 border-b border-emerald-900/50 lg:hidden">
          <span className="font-extrabold text-base text-white">
            Green<span className="text-emerald-400">Shop</span>
          </span>
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-emerald-950/70 cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all duration-150 text-left cursor-pointer border ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 font-semibold'
                    : 'text-neutral-300 hover:text-white hover:bg-emerald-950/60 hover:translate-x-0.5 border-transparent font-medium'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-neutral-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                      item.badgeClass || 'bg-emerald-950 text-emerald-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Settings Item with Icon */}
          {onOpenSettings && (
            <div className="pt-3 mt-3 border-t border-emerald-900/50">
              <button
                id="sidebar-nav-settings"
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onOpenSettings('settings');
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-300 hover:text-white hover:bg-emerald-950/60 hover:translate-x-0.5 transition-all duration-150 text-left cursor-pointer"
              >
                <Settings className="w-4 h-4 text-emerald-400/90 shrink-0" />
                <span>Settings</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
