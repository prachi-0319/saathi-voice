'use client';
// src/contexts/LanguageContext.tsx
// Profile-level language handling and reactive UI translation

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getTranslation, TranslationKey } from '@/lib/i18n/translations';
import { SUPPORTED_LANGUAGES, LanguageMeta, getLanguageMeta } from '@/lib/i18n/languages';

interface LanguageContextType {
  language: string;
  languageMeta: LanguageMeta;
  setLanguage: (lang: string) => Promise<void>;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  supportedLanguages: LanguageMeta[];
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'hi-IN',
  languageMeta: SUPPORTED_LANGUAGES[0],
  setLanguage: async () => {},
  t: (key) => key,
  supportedLanguages: SUPPORTED_LANGUAGES,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedProfile = sessionStorage.getItem('activeProfile');
        if (storedProfile) {
          const p = JSON.parse(storedProfile);
          if (p.language) return p.language;
        }
        const savedLang = localStorage.getItem('saathi-language');
        if (savedLang) return savedLang;
      } catch {}
    }
    return 'hi-IN';
  });

  // Load language from active profile or localStorage
  useEffect(() => {
    try {
      let resolvedLang = 'hi-IN';
      const storedProfile = sessionStorage.getItem('activeProfile');
      if (storedProfile) {
        const p = JSON.parse(storedProfile);
        if (p.language) {
          resolvedLang = p.language;
          setLanguageState(p.language);
          if (typeof document !== 'undefined') {
            document.documentElement.lang = p.language.split('-')[0];
          }
          return;
        }
      }
      const savedLang = localStorage.getItem('saathi-language');
      if (savedLang) {
        resolvedLang = savedLang;
        setLanguageState(savedLang);
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = resolvedLang.split('-')[0];
      }
    } catch {}
  }, []);

  const setLanguage = useCallback(async (newLang: string) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem('saathi-language', newLang);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = (newLang || 'hi').split('-')[0];
      }

      // Update activeProfile in sessionStorage
      const storedProfile = sessionStorage.getItem('activeProfile');
      if (storedProfile) {
        const p = JSON.parse(storedProfile);
        p.language = newLang;
        sessionStorage.setItem('activeProfile', JSON.stringify(p));

        // Persist to database if profile ID exists
        if (p.id) {
          fetch(`/api/profiles/${p.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language: newLang }),
          }).catch(err => console.warn('Failed to persist profile language:', err));
        }
      }
    } catch (e) {
      console.warn('Error saving language preference:', e);
    }
  }, []);

  const t = useCallback((key: TranslationKey, params?: Record<string, string | number>): string => {
    return getTranslation(language, key, params);
  }, [language]);

  const languageMeta = getLanguageMeta(language);

  return (
    <LanguageContext.Provider value={{ language, languageMeta, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
