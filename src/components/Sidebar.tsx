import {
  BarChart3,
  CalendarDays,
  FileText,
  Home,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { PageId } from '../types/content';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  mobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
  revisionCount: number;
}

const NAV_ITEMS: { id: PageId; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
  { id: 'calendar', label: 'Kalender', shortLabel: 'Kalender', icon: CalendarDays },
  { id: 'create', label: 'Buat Konten', shortLabel: 'Buat', icon: Plus },
  { id: 'content', label: 'Daftar Konten', shortLabel: 'Konten', icon: FileText },
  { id: 'revision', label: 'Revisi', shortLabel: 'Revisi', icon: RefreshCw },
  { id: 'stats', label: 'Statistik', shortLabel: 'Statistik', icon: BarChart3 },
  { id: 'settings', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

const MOBILE_TAB_IDS: PageId[] = ['home', 'calendar', 'create', 'content', 'revision'];

export function Sidebar({
  activePage,
  onNavigate,
  onLogout,
  mobileDrawerOpen,
  onCloseMobileDrawer,
  revisionCount,
}: SidebarProps) {
  const mobileTabs = NAV_ITEMS.filter((item) => MOBILE_TAB_IDS.includes(item.id));

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-[228px] bg-white border-r border-[#F8E7EE] px-5 pt-8 pb-6 z-30">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left text-[28px] font-extrabold tracking-[-0.04em] text-[#F43F78] px-3 mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78] rounded-xl"
        >
          Contently
        </button>

        <nav className="flex flex-col gap-1.5" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`group flex items-center justify-between w-full px-4 py-3 rounded-[14px] text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78] ${
                  isActive
                    ? 'bg-[#FCE7EF] text-[#E82E69]'
                    : 'text-[#624E5B] hover:bg-[#FFF5F8] hover:text-[#F43F78]'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <Icon
                    className={`w-[19px] h-[19px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#F43F78]'
                        : 'text-[#7F6877] group-hover:text-[#F43F78]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'revision' && revisionCount > 0 && (
                  <span className="text-[11px] font-bold tabular-nums text-[#9333EA] bg-[#F5EBFB] px-2 py-0.5 rounded-full">
                    {revisionCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-[#F8E7EE]">
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-3.5 w-full px-4 py-3 rounded-[14px] text-[14px] font-semibold bg-[#FFF1F5] text-[#F43F78] hover:bg-[#FCE7EF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78]"
          >
            <LogOut className="w-[19px] h-[19px] shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer for full menu access */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F1A24]/35 backdrop-blur-[2px]"
            onClick={onCloseMobileDrawer}
          />
          <div className="relative w-[272px] max-w-[82vw] bg-white h-full flex flex-col px-5 pt-6 pb-6 shadow-xl z-10">
            <div className="flex items-center justify-between mb-8 px-1">
              <span className="text-[24px] font-extrabold tracking-[-0.04em] text-[#F43F78]">
                Contently
              </span>
              <button
                type="button"
                onClick={onCloseMobileDrawer}
                aria-label="Tutup menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#FFF0F5] text-[#F43F78]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5" aria-label="Menu mobile">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobileDrawer();
                    }}
                    className={`flex items-center justify-between w-full min-h-[44px] px-4 py-2.5 rounded-[14px] text-[14px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#FCE7EF] text-[#E82E69]'
                        : 'text-[#624E5B] hover:bg-[#FFF5F8] hover:text-[#F43F78]'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'revision' && revisionCount > 0 && (
                      <span className="text-[11px] font-bold tabular-nums text-[#9333EA] bg-[#F5EBFB] px-2 py-0.5 rounded-full">
                        {revisionCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto pt-5 border-t border-[#F8E7EE]">
              <button
                type="button"
                onClick={() => {
                  onCloseMobileDrawer();
                  onLogout();
                }}
                className="flex items-center gap-3.5 w-full min-h-[44px] px-4 py-2.5 rounded-[14px] text-[14px] font-semibold bg-[#FFF1F5] text-[#F43F78]"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (58px height) */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F8DCE6] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[58px] px-1">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const isCreate = item.id === 'create';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
                  isActive ? 'text-[#F43F78]' : 'text-[#7B6974]'
                }`}
              >
                {isCreate ? (
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-95 ${
                      isActive
                        ? 'bg-[#E82E69] text-white'
                        : 'bg-[#F43F78] text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                ) : (
                  <>
                    <div className="relative">
                      <Icon
                        className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                      />
                      {item.id === 'revision' && revisionCount > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9333EA] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                          {revisionCount}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] mt-0.5 tracking-tight whitespace-nowrap ${
                        isActive ? 'font-bold text-[#F43F78]' : 'font-medium'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
