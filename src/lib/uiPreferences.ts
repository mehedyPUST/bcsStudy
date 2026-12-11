export type ThemeMode = 'light' | 'dark';
export type ColorProfile = 'standard' | 'eye-comfort' | 'daraz';
export type ReadingScale = 'default' | 'comfort' | 'large';
export type ReadingMeasure = 'focused' | 'wide';

export interface UiPreferences {
  theme: ThemeMode;
  colorProfile: ColorProfile;
  readingScale: ReadingScale;
  readingMeasure: ReadingMeasure;
  reducedMotion: boolean;
  hapticFeedback: boolean;
}

export const UI_PREFS_STORAGE_KEY = 'bcs_ui_prefs_v1';

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  theme: 'light',
  colorProfile: 'standard',
  readingScale: 'default',
  readingMeasure: 'focused',
  reducedMotion: false,
  hapticFeedback: true,
};

export function getMetaThemeColor(theme: ThemeMode, colorProfile: ColorProfile): string {
  if (colorProfile === 'eye-comfort') {
    return theme === 'dark' ? '#11100D' : '#276347';
  }
  if (colorProfile === 'daraz') {
    return theme === 'dark' ? '#151210' : '#F85606';
  }
  return theme === 'dark' ? '#090D16' : '#2563EB';
}

export function sanitizeUiPreferences(
  raw: unknown,
  fallback: UiPreferences = DEFAULT_UI_PREFERENCES
): UiPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  const theme: ThemeMode = obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : fallback.theme;

  let colorProfile: ColorProfile = fallback.colorProfile;
  if (
    obj.colorProfile === 'standard' ||
    obj.colorProfile === 'eye-comfort' ||
    obj.colorProfile === 'daraz'
  ) {
    colorProfile = obj.colorProfile;
  } else if (typeof obj.eyeShield === 'boolean') {
    colorProfile = obj.eyeShield ? 'eye-comfort' : 'standard';
  }

  const readingScale: ReadingScale =
    obj.readingScale === 'default' || obj.readingScale === 'comfort' || obj.readingScale === 'large'
      ? obj.readingScale
      : fallback.readingScale;

  const readingMeasure: ReadingMeasure =
    obj.readingMeasure === 'focused' || obj.readingMeasure === 'wide'
      ? obj.readingMeasure
      : fallback.readingMeasure;

  const reducedMotion =
    typeof obj.reducedMotion === 'boolean' ? obj.reducedMotion : fallback.reducedMotion;

  const hapticFeedback =
    typeof obj.hapticFeedback === 'boolean' ? obj.hapticFeedback : fallback.hapticFeedback;

  return {
    theme,
    colorProfile,
    readingScale,
    readingMeasure,
    reducedMotion,
    hapticFeedback,
  };
}

export function loadStoredUiPreferences(): UiPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_UI_PREFERENCES };
  }
  try {
    const raw = window.localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UI_PREFERENCES };
    return sanitizeUiPreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_UI_PREFERENCES };
  }
}

export function saveStoredUiPreferences(prefs: UiPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
