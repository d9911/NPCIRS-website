import { useState } from 'react';
import { NavLink } from 'react-router';

import { useRegions, type Region } from '@/entities/region';
import { SUPPLY_PATH } from '@/shared/config';
import { useT } from '@/shared/i18n';
import { ErrorState, GlassCard, SearchInput, Skeleton } from '@/shared/ui';

import s from './RegionList.module.scss';

const GROUPS = [
  { kind: 'subject', title: 'regions.subjects' },
  { kind: 'federal', title: 'regions.federal' },
] as const;

const matches = (r: Region, q: string) => !q || `${r.name} ${r.shortName ?? ''} ${r.code}`.toLowerCase().includes(q);

export function RegionList() {
  const t = useT();
  const [query, setQuery] = useState('');
  const { data, isPending, isError, refetch } = useRegions();
  const q = query.trim().toLowerCase();
  const found = (data ?? []).filter((r) => matches(r, q));

  return (
    <GlassCard className={s.card} aria-labelledby='regions-title'>
      <h2 id='regions-title' className='visually-hidden'>
        {t('regions.label')}
      </h2>
      <SearchInput type='search' value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('regions.search')} aria-label={t('regions.search')} />

      {isPending && <Skeleton height='24rem' />}
      {isError && <ErrorState title={t('common.loadError')} hint={t('common.loadHint')} retryLabel={t('common.retry')} onRetry={() => void refetch()} />}
      {data && !found.length && <p className={s.empty}>{t('regions.empty')}</p>}

      <div className={s.scroll}>
        {GROUPS.map(({ kind, title }) => {
          const items = found.filter((r) => r.kind === kind);
          if (!items.length) return null;
          return (
            <section key={kind} aria-labelledby={`group-${kind}`}>
              <h3 id={`group-${kind}`} className={s.group}>
                {t(title)} <span>{items.length}</span>
              </h3>
              <ul className={s.list}>
                {items.map((r) => (
                  <li key={r.code}>
                    <NavLink to={`${SUPPLY_PATH}/${r.code}`} className={({ isActive }) => [s.item, isActive && s.active].filter(Boolean).join(' ')}>
                      <span className={s.name}>{r.name}</span>
                      {r.suppliers > 0 && (
                        <span className={s.count} title={t('regions.count', { n: r.suppliers })}>
                          <span aria-hidden>{r.suppliers}</span>
                          <span className='visually-hidden'>{t('regions.count', { n: r.suppliers })}</span>
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </GlassCard>
  );
}
