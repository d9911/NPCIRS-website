import { Link } from 'react-router';

import { useSupplyStats } from '@/entities/supplier';
import { SECTIONS, SUPPLY_PATH } from '@/shared/config';
import { useLocale, useT } from '@/shared/i18n';
import { formatNumber } from '@/shared/lib';
import { buttonClass, ErrorState, GlassCard, Icon, Skeleton } from '@/shared/ui';

import s from './DashboardPage.module.scss';

export function DashboardPage() {
  const t = useT();
  const locale = useLocale();
  const { data, isPending, isError, refetch } = useSupplyStats();

  return (
    <>
      <header className={s.header}>
        <h1>{t('dashboard.title')}</h1>
        <p>{t('dashboard.subtitle')}</p>
      </header>

      {isPending && <Skeleton height='8rem' />}
      {isError && (
        <GlassCard>
          <ErrorState title={t('common.loadError')} hint={t('common.loadHint')} retryLabel={t('common.retry')} onRetry={() => void refetch()} />
        </GlassCard>
      )}
      {data && (
        <div className={s.tiles}>
          <GlassCard tilt heading={t('stats.regions')}>
            <strong className={s.value}>{data.subjects + data.federal}</strong>
            <p>{t('stats.regionsHint', { subjects: data.subjects, federal: data.federal })}</p>
          </GlassCard>
          <GlassCard tilt heading={t('stats.covered')}>
            <strong className={s.value}>{data.regionsWithData}</strong>
            <p>{t('stats.coveredHint', { total: data.subjects + data.federal })}</p>
          </GlassCard>
          <GlassCard tilt heading={t('stats.orgs')}>
            <strong className={s.value}>{data.organizations}</strong>
            <p>{t('stats.orgsHint')}</p>
          </GlassCard>
          <GlassCard tilt heading={t('stats.plasma')}>
            <strong className={s.value}>{formatNumber(data.products[0]?.volume, locale, 1)}</strong>
            <p>{t('stats.plasmaHint')}</p>
          </GlassCard>
        </div>
      )}

      <div className={s.grid}>
        <GlassCard heading={t('planning.title')} className={s.planning}>
          <p>{t('planning.text')}</p>
          {data && (
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope='col'>{t('planning.product')}</th>
                  <th scope='col'>{t('planning.volume')}</th>
                  <th scope='col'>{t('planning.price')}</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((p) => (
                  <tr key={p.product}>
                    <th scope='row'>{t(`product.${p.product}`)}</th>
                    <td>{formatNumber(p.volume, locale, 1)}</td>
                    <td>{formatNumber(p.price, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Link to={SUPPLY_PATH} className={buttonClass('primary')}>
            {t('planning.open')}
            <Icon name='arrowRight' size={18} />
          </Link>
        </GlassCard>

        <GlassCard heading={t('top.title')}>
          {data && !data.topRegions.length && <p>{t('top.empty')}</p>}
          <ol className={s.top}>
            {data?.topRegions.map((r) => (
              <li key={r.code}>
                <Link to={`${SUPPLY_PATH}/${r.code}`}>{r.name}</Link>
                <span>
                  {t('top.volume', { volume: formatNumber(r.volume, locale, 1) })} · {t('top.orgs', { n: r.organizations })}
                </span>
              </li>
            ))}
          </ol>
        </GlassCard>

        <GlassCard heading={t('tasks.title')}>
          <ul className={s.tasks}>
            {SECTIONS.map((x) => (
              <li key={x.id}>
                <Link to={x.ready ? SUPPLY_PATH : `/${x.id}`}>{t(`section.${x.id}`)}</Link>
                <span data-ready={x.ready}>{t(x.ready ? 'tasks.ready' : 'tasks.soon')}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard heading={t('about.title')}>
          <ol className={s.steps}>
            <li>{t('about.step1')}</li>
            <li>{t('about.step2')}</li>
            <li>{t('about.step3')}</li>
          </ol>
        </GlassCard>
      </div>
    </>
  );
}
