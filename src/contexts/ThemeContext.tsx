'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { saveUserThemeToDatabases } from '@/src/lib/bcsStore';
import { auth } from '@/src/lib/firebase';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  hydrateThemeFromDb: (mode?: ThemeMode | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', mode === 'dark' ? '#001E2B' : '#059669');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  const hydrateThemeFromDb = useCallback((mode?: ThemeMode | null) => {
    if (mode !== 'light' && mode !== 'dark') return;
    setThemeState(mode);
    applyThemeToDocument(mode);
  }, []);

  const persistTheme = useCallback((next: ThemeMode) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    void saveUserThemeToDatabases(uid, next);
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      applyThemeToDocument(next);
      persistTheme(next);
    },
    [persistTheme]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      applyThemeToDocument(next);
      persistTheme(next);
      return next;
    });
  }, [persistTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, hydrateThemeFromDb }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
