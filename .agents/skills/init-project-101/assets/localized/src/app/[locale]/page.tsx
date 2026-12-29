import { getTranslations } from 'next-intl/server';
import { Home } from '@/features/home';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { ROUTE } from '@/routes';

export default async function Page() {
  const t = await getTranslations('Home');
  return (
    <Home name="__PROJECT_NAME__" greeting={t('greeting')}>
      <nav className="flex flex-wrap justify-center gap-4">
        {routing.locales.map((locale) => (
          <Link
            key={locale}
            locale={locale}
            href={ROUTE.HOME}
            hrefLang={locale}
            className="underline underline-offset-4"
          >
            {locale}
          </Link>
        ))}
      </nav>
    </Home>
  );
}
