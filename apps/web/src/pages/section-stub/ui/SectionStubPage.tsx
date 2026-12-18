import { Link } from 'react-router';

import { SUPPLY_PATH, type SectionId } from '@/shared/config';
import { useT } from '@/shared/i18n';
import { buttonClass, GlassCard } from '@/shared/ui';

import s from './SectionStubPage.module.scss';

export function SectionStubPage({ id }: { id: SectionId }) {
  const t = useT();

  return (
    <GlassCard className={s.card}>
      <p className={s.eyebrow}>{t('stub.eyebrow')}</p>
      <h1>{t(`section.${id}`)}</h1>
      <p>{t('stub.text')}</p>
      <div className={s.links}>
        <Link to={SUPPLY_PATH} className={buttonClass('primary')}>
          {t('stub.open')}
        </Link>
        <Link to='/' className={buttonClass()}>
          {t('stub.back')}
        </Link>
      </div>
    </GlassCard>
  );
}
