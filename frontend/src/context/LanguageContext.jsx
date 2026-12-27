import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';

const STORAGE_KEY = 'cinematch_lang';
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'id' ? 'id' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = useCallback((nextLang) => {
    const safe = nextLang === 'id' ? 'id' : 'en';
    setLangState(safe);
    try {
      localStorage.setItem(STORAGE_KEY, safe);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: translations[lang] || translations.en,
    }),
    [lang, setLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
