import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
} from 'lucide-react';
import { NotificationItem, PageId, UserSettings } from '../types/content';

interface HeaderProps {
  settings: UserSettings;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNotificationClick: (notif: NotificationItem) => void;
  onNavigate: (page: PageId) => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

export function Header({
  settings,
  notifications,
  onMarkAllRead,
  onNotificationClick,
  onNavigate,
  onOpenMobileMenu,
  onLogout,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initial = (settings.name?.trim()[0] || 'S').toUpperCase();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 lg:static z-30 bg-[#FFFAFB]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-b border-[#F8DCE6] lg:border-0 px-4 lg:px-0 h-[52px] lg:h-auto flex items-center justify-between lg:mb-6">
      {/* Mobile Left: Menu Drawer + Contently Wordmark */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#624E5B] hover:bg-[#FFF0F5] hover:text-[#F43F78]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-[20px] font-extrabold tracking-[-0.04em] text-[#F43F78] whitespace-nowrap"
        >
          Contently
        </button>
      </div>

      {/* Desktop Left: Greeting */}
      <div className="hidden lg:block">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1F1A24] leading-tight">
          Halo, {settings.name}!
        </h1>
        <p className="text-[14px] text-[#7B6974] mt-0.5">
          Semangat membuat konten terbaik untuk publik.
        </p>
      </div>

      {/* Right: Notification Bell & Profile Dropdown */}
      <div className="flex items-center gap-2 lg:gap-4 shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            aria-label="Notifikasi"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#624E5B] hover:bg-[#FFF0F5] hover:text-[#F43F78] transition-colors"
          >
            <Bell className="w-[21px] h-[21px]" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F43F78] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[310px] sm:w-[340px] bg-white border border-[#F8DCE6] rounded-[18px] shadow-[0_14px_34px_rgba(244,63,120,0.12)] overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#F8E7EE]">
                <span className="text-[14px] font-bold text-[#1F1A24]">
                  Notifikasi
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="flex items-center gap-1 text-[12px] font-semibold text-[#F43F78] hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Tandai dibaca
                  </button>
                )}
              </div>

              <div className="max-h-[300px] overflow-y-auto divide-y divide-[#F8E7EE]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-[13px] text-[#7B6974]">
                    Belum ada notifikasi baru.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onNotificationClick(n);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 transition-colors hover:bg-[#FFF7FA] ${
                        n.read ? 'bg-white' : 'bg-[#FFF5F8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-[13px] font-semibold text-[#1F1A24]">
                          {n.title}
                        </span>
                        <span className="text-[11px] text-[#8E7985] tabular-nums shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#6E5C67] leading-relaxed">
                        {n.message}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar + Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Menu profil"
            className="flex items-center gap-2 min-h-[44px] rounded-full pl-1 pr-1.5 hover:bg-[#FFF0F5] transition-colors"
          >
            {settings.avatarUrl ? (
              <img
                src={settings.avatarUrl}
                alt={settings.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 lg:w-12 lg:h-12 rounded-full object-cover border-2 border-white ring-1 ring-[#F8DCE6]"
              />
            ) : (
              <div className="w-9 h-9 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-[#FCE7EF] to-[#F8B8CE] flex items-center justify-center text-[#C8275D] font-bold text-[14px] lg:text-[17px] border-2 border-white ring-1 ring-[#F8DCE6]">
                {initial}
              </div>
            )}
            <ChevronDown className="w-4 h-4 text-[#624E5B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-[228px] bg-white border border-[#F8DCE6] rounded-[18px] shadow-[0_14px_34px_rgba(244,63,120,0.12)] py-2 z-50">
              <div className="px-4 py-2.5 border-b border-[#F8E7EE]">
                <p className="text-[14px] font-bold text-[#1F1A24] truncate">
                  {settings.name}
                </p>
                <p className="text-[12px] text-[#7B6974] truncate">
                  {settings.email}
                </p>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('stats');
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] font-medium text-[#4F3E49] hover:bg-[#FFF5F8] hover:text-[#F43F78]"
                >
                  <BarChart3 className="w-4 h-4" />
                  Statistik Performa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] font-medium text-[#4F3E49] hover:bg-[#FFF5F8] hover:text-[#F43F78]"
                >
                  <Settings className="w-4 h-4" />
                  Pengaturan Akun
                </button>
              </div>
              <div className="pt-1 border-t border-[#F8E7EE]">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] font-semibold text-[#F43F78] hover:bg-[#FFF5F8]"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
