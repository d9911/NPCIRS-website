import { useT } from '@/shared/i18n';
import { themeStore } from '@/shared/lib';
import { Button } from '@/shared/ui';

export function ThemeToggle() {
  const t = useT();
  const theme = themeStore.use();
  return (
    <Button
      icon={theme === 'dark' ? 'sun' : 'moon'}
      aria-label={t('pref.theme')}
      title={t('pref.theme')}
      onClick={() => themeStore.set(theme === 'dark' ? 'light' : 'dark')}
    />
  );
}
