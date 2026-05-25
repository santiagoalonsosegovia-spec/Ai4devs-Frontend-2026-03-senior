import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

// Polyfill PointerEvent for @dnd-kit sensors (jsdom doesn't implement it)
class PointerEventPolyfill extends Event {
  constructor(type: string, params?: PointerEventInit) {
    super(type, params);
  }
}
Object.defineProperty(window, 'PointerEvent', { value: PointerEventPolyfill });

// Silence react-i18next "No i18next instance" warning in tests
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (opts && typeof opts === 'object') {
        return Object.entries(opts).reduce(
          (acc, [k, v]) => acc.replace(new RegExp(`{{${k}}}`, 'g'), String(v)),
          key
        );
      }
      return key;
    },
    i18n: { language: 'es', changeLanguage: jest.fn() },
  }),
  initReactI18next: { type: '3rdParty', init: jest.fn() },
  Trans: ({ children }: { children: React.ReactNode }) => children,
}));
