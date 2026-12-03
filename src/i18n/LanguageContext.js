import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import enConfig from '../siteConfig';
import esConfig from '../siteConfig.es';
import strings from './strings';

const STORAGE_KEY = 'wedding_lang';
const SUPPORTED = ['en', 'es'];
const configs = { en: enConfig, es: esConfig };

// Priority: ?lang= in URL  ->  saved choice  ->  browser language  ->  English
function detectLanguage() {
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (SUPPORTED.includes(param)) {
      localStorage.setItem(STORAGE_KEY, param);
      return param;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch {
    // localStorage unavailable (private mode etc.) - fall through to browser language
  }
  const browser = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return browser.toLowerCase().startsWith('es') ? 'es' : 'en';
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detectLanguage);

  const setLang = useCallback((next) => {
    if (!SUPPORTED.includes(next)) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const t = (key, vars) => {
      let str = strings[lang][key] ?? strings.en[key] ?? key;
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          str = str.split(`{${k}}`).join(v);
        });
      }
      return str;
    };
    return {
      lang,
      setLang,
      t,
      siteConfig: configs[lang],
      locale: lang === 'es' ? 'es-US' : 'en-US',
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
