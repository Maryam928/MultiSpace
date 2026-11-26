import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Theme preference:
 * - theme: 'light' | 'dark' | 'system' (persisted in ms-theme)
 * - accent: 'violet' | 'ocean' | 'emerald' | 'sunset' | 'amber' (persisted in ms-accent)
 */
const ThemeContext = createContext(null);
const STORAGE_KEY = 'ms-theme';
const ACCENT_KEY = 'ms-accent';
export const ACCENT_THEMES = [
  'violet',
  'indigo',
  'ocean',
  'cyan',
  'teal',
  'emerald',
  'lime',
  'amber',
  'coral',
  'sunset',
  'fuchsia',
  'slate',
];

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'system';
  } catch {
    return 'system';
  }
}

function readStoredAccent() {
  try {
    const val = localStorage.getItem(ACCENT_KEY);
    return ACCENT_THEMES.includes(val) ? val : 'violet';
  } catch {
    return 'violet';
  }
}

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStored);
  const [accent, setAccentState] = useState(readStoredAccent);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }, [resolved]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
  }, [accent]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
  }, []);

  const setAccent = useCallback((next) => {
    if (!ACCENT_THEMES.includes(next)) return;
    setAccentState(next);
    try { localStorage.setItem(ACCENT_KEY, next); } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolved === 'dark' ? 'light' : 'dark');
  }, [resolved, setTheme]);

  const value = useMemo(
    () => ({ theme, resolved, setTheme, toggleTheme, accent, setAccent }),
    [theme, resolved, setTheme, toggleTheme, accent, setAccent],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
