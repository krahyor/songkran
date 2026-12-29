import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: __LANGUAGES__,
  defaultLocale: '__LANGUAGE__',
  localePrefix: 'always',
  localeDetection: false,
});
