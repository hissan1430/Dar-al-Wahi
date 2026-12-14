import { useState, useCallback, useEffect } from 'react';

const PREFS_STORAGE_KEY = 'dar_alwahi_reader_prefs_v1';

export type TextScaleOption = 'compact' | 'normal' | 'large' | 'xlarge';
export type LineSpacingOption = 'compact' | 'comfortable' | 'relaxed';
export type BilingualMode = 'both' | 'arabic' | 'english';
export type BilingualLayout = 'stacked' | 'side-by-side';

export interface ReaderPreferences {
  englishScale: TextScaleOption;
  arabicScale: TextScaleOption;
  lineSpacing: LineSpacingOption;
  bilingualMode: BilingualMode;
  bilingualLayout: BilingualLayout;
}

const DEFAULT_PREFERENCES: ReaderPreferences = {
  englishScale: 'normal',
  arabicScale: 'normal',
  lineSpacing: 'comfortable',
  bilingualMode: 'both',
  bilingualLayout: 'stacked',
};

function readPreferences(): ReaderPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ReaderPreferences>;
    return {
      englishScale:
        parsed.englishScale === 'compact' ||
        parsed.englishScale === 'normal' ||
        parsed.englishScale === 'large' ||
        parsed.englishScale === 'xlarge'
          ? parsed.englishScale
          : DEFAULT_PREFERENCES.englishScale,
      arabicScale:
        parsed.arabicScale === 'compact' ||
        parsed.arabicScale === 'normal' ||
        parsed.arabicScale === 'large' ||
        parsed.arabicScale === 'xlarge'
          ? parsed.arabicScale
          : DEFAULT_PREFERENCES.arabicScale,
      lineSpacing:
        parsed.lineSpacing === 'compact' ||
        parsed.lineSpacing === 'comfortable' ||
        parsed.lineSpacing === 'relaxed'
          ? parsed.lineSpacing
          : DEFAULT_PREFERENCES.lineSpacing,
      bilingualMode:
        parsed.bilingualMode === 'both' ||
        parsed.bilingualMode === 'arabic' ||
        parsed.bilingualMode === 'english'
          ? parsed.bilingualMode
          : DEFAULT_PREFERENCES.bilingualMode,
      bilingualLayout:
        parsed.bilingualLayout === 'stacked' || parsed.bilingualLayout === 'side-by-side'
          ? parsed.bilingualLayout
          : DEFAULT_PREFERENCES.bilingualLayout,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function useReaderPreferences() {
  const [prefs, setPrefs] = useState<ReaderPreferences>(() => readPreferences());

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const updatePref = useCallback(
    <K extends keyof ReaderPreferences>(key: K, value: ReaderPreferences[K]) => {
      setPrefs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULT_PREFERENCES);
  }, []);

  return {
    prefs,
    updatePref,
    resetPrefs,
  };
}

export function getEnglishTypographyStyle(
  scale: TextScaleOption,
  spacing: LineSpacingOption
): { fontSize: string; lineHeight: string } {
  const fontMap: Record<TextScaleOption, string> = {
    compact: '1.04rem',
    normal: '1.22rem',
    large: '1.38rem',
    xlarge: '1.54rem',
  };
  const lineMap: Record<LineSpacingOption, string> = {
    compact: '1.62',
    comfortable: '1.84',
    relaxed: '2.05',
  };
  return {
    fontSize: fontMap[scale],
    lineHeight: lineMap[spacing],
  };
}

export function getArabicTypographyStyle(
  scale: TextScaleOption,
  spacing: LineSpacingOption
): { fontSize: string; lineHeight: string; wordSpacing: string } {
  const fontMap: Record<TextScaleOption, string> = {
    compact: '1.35rem',
    normal: '1.7rem',
    large: '2.05rem',
    xlarge: '2.35rem',
  };
  const lineMap: Record<LineSpacingOption, string> = {
    compact: '2.1',
    comfortable: '2.38',
    relaxed: '2.72',
  };
  return {
    fontSize: fontMap[scale],
    lineHeight: lineMap[spacing],
    wordSpacing: '0.04em',
  };
}
