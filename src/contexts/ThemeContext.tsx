'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { saveUserThemeToDatabases } from '@/src/lib/bcsStore';
import { auth } from '@/src/lib/firebase';

export type ThemeMode = 'light' | 'dark';
export type ReadingScale = 'default' | 'comfort' | 'large';
export type ReadingMeasure = 'focused' | 'wide';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  hydrateThemeFromDb: (mode?: ThemeMode | null) => void;
  eyeShield: boolean;
  setEyeShield: (next: boolean) => void;
  toggleEyeShield: () => void;
  readingScale: ReadingScale;
  setReadingScale: (next: ReadingScale) => void;
  readingMeasure: ReadingMeasure;
  setReadingMeasure: (next: ReadingMeasure) => void;
  focusMode: boolean;
  setFocusMode: (next: boolean) => void;
  toggleFocusMode: () => void;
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
    metaTheme.setAttribute('content', mode === 'dark' ? '#0E1519' : '#276347');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [eyeShield, setEyeShield] = useState<boolean>(false);
  const [readingScale, setReadingScale] = useState<ReadingScale>('default');
  const [readingMeasure, setReadingMeasure] = useState<ReadingMeasure>('focused');
  const [focusMode, setFocusMode] = useState<boolean>(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.eyeShield = eyeShield ? 'warm' : 'standard';
    root.dataset.readScale = readingScale;
    root.dataset.readMeasure = readingMeasure;
    root.dataset.focusMode = focusMode ? 'on' : 'off';
  }, [eyeShield, readingScale, readingMeasure, focusMode]);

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

  const toggleEyeShield = useCallback(() => {
    setEyeShield((prev) => !prev);
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => !prev);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        hydrateThemeFromDb,
        eyeShield,
        setEyeShield,
        toggleEyeShield,
        readingScale,
        setReadingScale,
        readingMeasure,
        setReadingMeasure,
        focusMode,
        setFocusMode,
        toggleFocusMode,
      }}
    >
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
