import { render } from '@testing-library/react';
import App from './App';
import { LanguageProvider } from './i18n/LanguageContext';

test('renders app without crashing', () => {
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>
  );
});
