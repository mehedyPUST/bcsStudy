'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { saveUserThemeToDatabases } from '@/src/lib/bcsStore';
import { auth } from '@/src/lib/firebase';
import {
  DEFAULT_UI_PREFERENCES,
  getMetaThemeColor,
  loadStoredUiPreferences,
  saveStoredUiPreferences,
  type ColorProfile,
  type ReadingMeasure,
  type ReadingScale,
  type ThemeMode,
} from '@/src/lib/uiPreferences';

export type { ColorProfile, ReadingMeasure, ReadingScale, ThemeMode };

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  hydrateThemeFromDb: (mode?: ThemeMode | null) => void;
  colorProfile: ColorProfile;
  setColorProfile: (next: ColorProfile) => void;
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
  reducedMotion: boolean;
  setReducedMotion: (next: boolean) => void;
  resetAppearanceDefaults: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(mode: ThemeMode, colorProfile: ColorProfile) {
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
    metaTheme.setAttribute('content', getMetaThemeColor(mode, colorProfile));
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [prefsHydrated, setPrefsHydrated] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>(DEFAULT_UI_PREFERENCES.theme);
  const [colorProfile, setColorProfileState] = useState<ColorProfile>(
    DEFAULT_UI_PREFERENCES.colorProfile
  );
  const [readingScale, setReadingScaleState] = useState<ReadingScale>(
    DEFAULT_UI_PREFERENCES.readingScale
  );
  const [readingMeasure, setReadingMeasureState] = useState<ReadingMeasure>(
    DEFAULT_UI_PREFERENCES.readingMeasure
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(
    DEFAULT_UI_PREFERENCES.reducedMotion
  );
  const [focusMode, setFocusMode] = useState<boolean>(false);

  const eyeShield = colorProfile === 'eye-comfort';

  // Hydrate persisted client preferences cleanly after mount to prevent SSR hydration drift
  useEffect(() => {
    const stored = loadStoredUiPreferences();
    setThemeState(stored.theme);
    setColorProfileState(stored.colorProfile);
    setReadingScaleState(stored.readingScale);
    setReadingMeasureState(stored.readingMeasure);
    setReducedMotionState(stored.reducedMotion);
    applyThemeToDocument(stored.theme, stored.colorProfile);
    setPrefsHydrated(true);
  }, []);

  // Apply data attributes & persist client preferences on update
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.colorProfile = colorProfile;
    root.dataset.eyeShield = eyeShield ? 'warm' : 'standard';
    root.dataset.readScale = readingScale;
    root.dataset.readMeasure = readingMeasure;
    root.dataset.focusMode = focusMode ? 'on' : 'off';
    root.dataset.reducedMotion = reducedMotion ? 'on' : 'off';
    applyThemeToDocument(theme, colorProfile);

    if (prefsHydrated) {
      saveStoredUiPreferences({
        theme,
        colorProfile,
        readingScale,
        readingMeasure,
        reducedMotion,
      });
    }
  }, [theme, colorProfile, eyeShield, readingScale, readingMeasure, focusMode, reducedMotion, prefsHydrated]);

  const hydrateThemeFromDb = useCallback((mode?: ThemeMode | null) => {
    if (mode !== 'light' && mode !== 'dark') return;
    setThemeState(mode);
  }, []);

  const persistTheme = useCallback((next: ThemeMode) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    void saveUserThemeToDatabases(uid, next);
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      persistTheme(next);
    },
    [persistTheme]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      persistTheme(next);
      return next;
    });
  }, [persistTheme]);

  const setColorProfile = useCallback((next: ColorProfile) => {
    setColorProfileState(next);
  }, []);

  const setEyeShield = useCallback((next: boolean) => {
    setColorProfileState(next ? 'eye-comfort' : 'standard');
  }, []);

  const toggleEyeShield = useCallback(() => {
    setColorProfileState((prev) => (prev === 'eye-comfort' ? 'standard' : 'eye-comfort'));
  }, []);

  const setReadingScale = useCallback((next: ReadingScale) => {
    setReadingScaleState(next);
  }, []);

  const setReadingMeasure = useCallback((next: ReadingMeasure) => {
    setReadingMeasureState(next);
  }, []);

  const setReducedMotion = useCallback((next: boolean) => {
    setReducedMotionState(next);
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => !prev);
  }, []);

  const resetAppearanceDefaults = useCallback(() => {
    setThemeState(DEFAULT_UI_PREFERENCES.theme);
    persistTheme(DEFAULT_UI_PREFERENCES.theme);
    setColorProfileState(DEFAULT_UI_PREFERENCES.colorProfile);
    setReadingScaleState(DEFAULT_UI_PREFERENCES.readingScale);
    setReadingMeasureState(DEFAULT_UI_PREFERENCES.readingMeasure);
    setReducedMotionState(DEFAULT_UI_PREFERENCES.reducedMotion);
    setFocusMode(false);
  }, [persistTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        hydrateThemeFromDb,
        colorProfile,
        setColorProfile,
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
        reducedMotion,
        setReducedMotion,
        resetAppearanceDefaults,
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
