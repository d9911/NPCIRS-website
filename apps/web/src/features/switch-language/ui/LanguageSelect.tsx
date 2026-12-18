import { LOCALE_NAMES, LOCALES, localeStore, useLocale, useT, type Locale } from '@/shared/i18n';
import { Icon } from '@/shared/ui';

import s from './LanguageSelect.module.scss';

export function LanguageSelect() {
  const t = useT();
  const locale = useLocale();
  return (
    <label className={s.root}>
      <Icon name='globe' size={18} />
      <span className='visually-hidden'>{t('pref.language')}</span>
      <select value={locale} onChange={(e) => localeStore.set(e.target.value as Locale)} className={s.select}>
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
