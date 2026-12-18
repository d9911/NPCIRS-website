import { Link } from 'react-router';

import { useT } from '@/shared/i18n';
import { buttonClass, GlassCard } from '@/shared/ui';

export function NotFoundPage() {
  const t = useT();
  return (
    <GlassCard>
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.text')}</p>
      <Link to='/' className={buttonClass()}>
        {t('stub.back')}
      </Link>
    </GlassCard>
  );
}
