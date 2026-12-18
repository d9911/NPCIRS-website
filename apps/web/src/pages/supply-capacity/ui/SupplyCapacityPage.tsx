import { useParams } from 'react-router';

import { useRegions } from '@/entities/region';
import { useT } from '@/shared/i18n';
import { GlassCard } from '@/shared/ui';
import { RegionList } from '@/widgets/region-list';
import { SuppliersGrid } from '@/widgets/suppliers-grid';

import s from './SupplyCapacityPage.module.scss';

export function SupplyCapacityPage() {
  const t = useT();
  const { code } = useParams();
  const region = useRegions().data?.find((r) => r.code === code);

  return (
    <>
      <header className={s.header}>
        <h1>{t('supply.title')}</h1>
        <p>{t('supply.subtitle')}</p>
      </header>
      <div className={s.layout}>
        <RegionList />
        {region ? (
          <SuppliersGrid key={region.code} code={region.code} regionName={region.name} />
        ) : (
          <GlassCard>
            <p className={s.pick}>{t('grid.pick')}</p>
          </GlassCard>
        )}
      </div>
    </>
  );
}
