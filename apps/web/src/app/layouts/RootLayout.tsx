import { useEffect } from 'react';
import { Outlet } from 'react-router';

import { useLocale, useT } from '@/shared/i18n';
import { themeStore } from '@/shared/lib';
import { Backdrop } from '@/shared/ui';
import { Sidebar } from '@/widgets/sidebar';

export function RootLayout() {
  const t = useT();
  const locale = useLocale();
  const theme = themeStore.use();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
  }, [locale, theme]);

  return (
    <>
      <Backdrop />
      <a className='skip-link' href='#main'>
        {t('app.skip')}
      </a>
      <div className='shell'>
        <Sidebar />
        <div className='content'>
          <main id='main'>
            <Outlet />
          </main>
          <footer className='footer'>
            <span>{t('app.footer')}</span>
            <span>© 2022–2026 d9911 · MIT</span>
          </footer>
        </div>
      </div>
    </>
  );
}
