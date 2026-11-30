import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('carcarex_lang') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const updateLang = (nextLang) => {
    const normalized = nextLang === 'bn' ? 'bn' : 'en';
    setLang(normalized);
    try {
      localStorage.setItem('carcarex_lang', normalized);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLang = () => updateLang(lang === 'en' ? 'bn' : 'en');
  const t = (enText, bnText) => (lang === 'bn' && bnText ? bnText : enText);

  return (
    <LanguageContext.Provider value={{ lang, setLang: updateLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      setLang: () => {},
      toggleLang: () => {},
      t: (enText) => enText,
    };
  }
  return ctx;
};
