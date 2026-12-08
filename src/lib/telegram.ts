import { NavSection } from '../types/nova';

export interface TelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export interface TelegramWebAppInstance {
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
    start_param?: string;
  };
  colorScheme?: 'light' | 'dark';
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

const VALID_SECTIONS: NavSection[] = [
  'bosh_sahifa',
  'ona_tili',
  'tarix',
  'ingliz_tili',
  'sat',
  'shaxmat',
  'oyinlar',
  'profil',
  'admin',
];

export function getTelegramWebApp(): TelegramWebAppInstance | null {
  if (typeof window === 'undefined') return null;
  const tg = window.Telegram?.WebApp;
  if (!tg) return null;
  // When loaded outside Telegram, telegram-web-app.js defines WebApp with empty initData
  const isActuallyTelegram = Boolean(tg.initData || tg.initDataUnsafe?.user);
  return isActuallyTelegram ? tg : null;
}

export function initTelegramWebApp(): {
  isMiniApp: boolean;
  userDisplayName: string | null;
  prefersDark: boolean | null;
} {
  const tg = getTelegramWebApp();
  if (!tg) {
    return { isMiniApp: false, userDisplayName: null, prefersDark: null };
  }

  try {
    tg.ready();
    tg.expand();
  } catch {
    // Ignore SDK errors in older clients
  }

  const user = tg.initDataUnsafe?.user;
  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim();
  const userDisplayName = fullName || (user?.username ? `@${user.username}` : null);
  const prefersDark = tg.colorScheme ? tg.colorScheme === 'dark' : null;

  return {
    isMiniApp: true,
    userDisplayName,
    prefersDark,
  };
}

export function applyTelegramThemeColors(darkMode: boolean) {
  const tg = getTelegramWebApp();
  if (!tg) return;
  try {
    const color = darkMode ? '#020617' : '#f8fafc';
    tg.setHeaderColor?.(color);
    tg.setBackgroundColor?.(color);
  } catch {
    // Ignore unsupported methods
  }
}

export function getInitialSectionFromUrl(): NavSection | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const param = (params.get('bolim') || params.get('tgWebAppStartParam') || '').trim() as NavSection;
  return VALID_SECTIONS.includes(param) ? param : null;
}
