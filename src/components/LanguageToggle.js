import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';

// Small EN | ES switch. `className` controls text colour so it works on any background.
function LanguageToggle({ className = '', activeClassName = 'font-semibold underline underline-offset-4' }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      className={`flex items-center gap-2 text-sm tracking-widest ${className}`}
      style={{ fontFamily: "'EB Garamond', Georgia, serif", letterSpacing: '0.12em' }}
      role="group"
      aria-label={t('lang.switchAria')}
    >
      {['en', 'es'].map((code, i) => (
        <React.Fragment key={code}>
          {i > 0 && <span aria-hidden="true">|</span>}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`uppercase bg-transparent border-0 p-0 cursor-pointer ${lang === code ? activeClassName : 'opacity-70 hover:opacity-100'}`}
          >
            {code}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

export default LanguageToggle;
