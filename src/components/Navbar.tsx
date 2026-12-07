import React, { useState } from 'react';
import {
  Bell,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { NavSection, NotificationItem } from '../types/nova';
import { AiUstozAvatar, NovaLogoMark } from './BrandLogos';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (sec: NavSection) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onOpenSearch: () => void;
  onOpenAiTutor: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  userDisplayName: string | null;
  isAdminUser: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'ona_tili', label: 'Ona tili' },
  { id: 'tarix', label: 'Tarix' },
  { id: 'ingliz_tili', label: 'Ingliz tili' },
  { id: 'sat', label: 'SAT' },
  { id: 'shaxmat', label: 'Shaxmat' },
  { id: 'oyinlar', label: "O'yinlar" },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  darkMode,
  onToggleDark,
  onOpenSearch,
  onOpenAiTutor,
  notifications,
  onMarkAllRead,
  userDisplayName,
  isAdminUser,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNav = (sec: NavSection) => {
    onNavigate(sec);
    setMobileOpen(false);
    setNotifOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand logo (single-line) */}
        <button
          type="button"
          onClick={() => handleNav('bosh_sahifa')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl p-0.5 group"
          aria-label="NOVA bosh sahifasiga o'tish"
        >
          <NovaLogoMark className="h-10 w-[70px] sm:h-11 sm:w-[78px] group-hover:scale-[1.03] transition-transform" />
          <span className="hidden sm:inline font-display text-lg font-bold tracking-tight text-[#0A2540] dark:text-white">
            NOVA
          </span>
        </button>

        {/* Zone 2: 6 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 h-full" aria-label="Asosiy menyu">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative h-full inline-flex items-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'text-[#0A2540] dark:text-sky-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2540] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-t bg-[#0284C7] dark:bg-sky-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search, Notifications, Theme, AI Tutor, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Qidiruv"
            aria-label="Platforma bo'ylab qidiruv"
          >
            <Search className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative h-10 w-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Bildirishnomalar"
              aria-label="Bildirishnomalar"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-sky-600" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Bildirishnomalar
                  </span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                  >
                    Barchasini oʻqilgan qilish
                  </button>
                </div>
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                      Hozircha yangi xabarlar yoʻq.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-lg border text-xs ${
                          n.read
                            ? 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                            : 'border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                            {n.timeLabel}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {n.body}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={darkMode ? 'Kunduzgi rejim' : 'Tungi rejim'}
            aria-label={darkMode ? 'Kunduzgi rejim' : 'Tungi rejim'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenAiTutor}
            className="hidden sm:inline-flex items-center gap-2 h-10 pl-1.5 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0A2540] dark:text-sky-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <AiUstozAvatar className="h-7 w-7 rounded-md" />
            AI Ustoz
          </button>

          {isAdminUser && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`hidden md:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeSection === 'admin'
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('profil')}
            className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeSection === 'profil'
                ? 'bg-sky-600 text-white'
                : 'bg-[#0A2540] dark:bg-sky-600 text-white hover:bg-[#12365a] dark:hover:bg-sky-500'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span className="max-w-[96px] truncate">
              {userDisplayName || 'Profil'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Mobil menyuni ochish"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('bosh_sahifa')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeSection === 'bosh_sahifa'
                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            Bosh sahifa
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeSection === item.id
                  ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAiTutor();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <AiUstozAvatar className="h-6 w-6 rounded-md" />
              AI Ustoz
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              Admin panel
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
