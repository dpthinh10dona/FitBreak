import React, { useCallback, useEffect, useState } from 'react';
import { translateEnglishMessage } from './englishMessages.js';
import { LanguageContext } from './useLanguage.js';

const LANG_STORAGE_KEY = 'fitbreak_lang';

const getInitialLang = () => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // ignore storage errors
  }
  return 'vi';
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(getInitialLang);

  const setLang = (next) => {
    const normalized = next === 'en' ? 'en' : 'vi';
    setLangState(normalized);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLang = () => {
    setLang(lang === 'vi' ? 'en' : 'vi');
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.title = lang === 'en'
        ? 'VitaLab | Workout and Nutrition'
        : 'VitaLab | Lịch vận động và dinh dưỡng';
    }
  }, [lang]);

  const t = useCallback((viText, enText) => {
    if (lang !== 'en') return viText;
    if (enText !== undefined) return enText;
    return translateEnglishMessage(viText);
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
