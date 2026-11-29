'use client';
// src/contexts/AppearanceContext.tsx
// Manages font-scale and high-contrast preferences, persisted to localStorage.
// Sets CSS custom properties on <html> element for global effect.

import React, { createContext, useContext, useEffect, useState } from 'react';

export type FontScale = 'normal' | 'large' | 'xl';

interface AppearanceContextType {
  fontScale: FontScale;
  setFontScale: (s: FontScale) => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
}

const AppearanceContext = createContext<AppearanceContextType>({
  fontScale: 'normal',
  setFontScale: () => {},
  highContrast: false,
  toggleHighContrast: () => {},
});

const SCALE_MAP: Record<FontScale, string> = {
  normal: '1',
  large:  '1.2',
  xl:     '1.4',
};

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [fontScale, setFontScaleState] = useState<FontScale>('normal');
  const [highContrast, setHighContrast] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('saathi-font-scale') as FontScale | null;
      if (stored && SCALE_MAP[stored]) setFontScaleState(stored);
      const hc = localStorage.getItem('saathi-high-contrast');
      if (hc === 'true') setHighContrast(true);
    } catch {
      // SSR / no localStorage
    }
  }, []);

  // Apply font scale to <html>
  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', SCALE_MAP[fontScale]);
    document.documentElement.setAttribute('data-font-scale', fontScale);
  }, [fontScale]);

  // Apply high-contrast class to <html>
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  function setFontScale(s: FontScale) {
    setFontScaleState(s);
    try { localStorage.setItem('saathi-font-scale', s); } catch {}
  }

  function toggleHighContrast() {
    setHighContrast(prev => {
      const next = !prev;
      try { localStorage.setItem('saathi-high-contrast', String(next)); } catch {}
      return next;
    });
  }

  return (
    <AppearanceContext.Provider value={{ fontScale, setFontScale, highContrast, toggleHighContrast }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  return useContext(AppearanceContext);
}

// Font scale labels for display
export const FONT_SCALE_LABELS: Record<FontScale, { label: string; display: string }> = {
  normal: { label: 'Normal', display: 'Aa'   },
  large:  { label: 'Large',  display: 'Aa+'  },
  xl:     { label: 'Extra Large', display: 'Aa++' },
};
