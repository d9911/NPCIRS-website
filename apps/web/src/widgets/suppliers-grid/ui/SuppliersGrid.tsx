import { useEffect, useState } from 'react';
import { useBlocker } from 'react-router';

import { matchesQuery, useSaveSuppliers, useSuppliers } from '@/entities/supplier';
import { PrintDocxLink } from '@/features/export-suppliers';
import { ImportDocxButton } from '@/features/import-suppliers';
import { featureEnabled } from '@/shared/config';
import { useT } from '@/shared/i18n';
import { Button, ErrorState, GlassCard, SearchInput, Skeleton } from '@/shared/ui';

import { useDraft } from '../model/use-draft';

import s from './SuppliersGrid.module.scss';
import { SupplierTable } from './SupplierTable';

type Message = { text: string; tone: 'info' | 'error' | 'success' } | null;

export function SuppliersGrid({ code, regionName }: { code: string; regionName: string }) {
  const t = useT();
  const suppliers = useSuppliers(code);
  const save = useSaveSuppliers(code);
  const draft = useDraft(suppliers.data);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState<Message>(null);

  // Leaving with unsaved rows asks first: another region, another page, or closing the tab.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => draft.dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (window.confirm(t('grid.discard'))) blocker.proceed();
    else blocker.reset();
  }, [blocker, t]);
  useEffect(() => {
    if (!draft.dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [draft.dirty]);

  if (suppliers.isPending) return <Skeleton height='28rem' />;
  if (suppliers.isError) {
    return (
      <GlassCard>
        <ErrorState title={t('common.loadError')} hint={t('common.loadHint')} retryLabel={t('common.retry')} onRetry={() => void suppliers.refetch()} />
      </GlassCard>
    );
  }

  const visible = draft.rows.map((row, i) => ({ row, n: i + 1 })).filter(({ row }) => matchesQuery(row, query));

  const onAdd = () => {
    setQuery('');
    const key = draft.add();
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>(`tr[data-key="${key}"] input`)?.focus());
  };

  const onSave = () => {
    setMessage(null);
    save.mutate(draft.rows, {
      onSuccess: () => {
        draft.reset();
        setMessage({ text: t('grid.saved'), tone: 'success' });
      },
      onError: (err) => setMessage({ text: t('grid.saveError', { error: err.message }), tone: 'error' }),
    });
  };

  const status: Message =
    draft.errorCount > 0
      ? { text: t('grid.errors', { n: draft.errorCount }), tone: 'error' }
      : save.isPending
        ? { text: t('grid.saving'), tone: 'info' }
        : (message ?? (draft.dirty ? { text: t('grid.unsaved'), tone: 'info' } : null));

  return (
    <GlassCard className={s.card} aria-labelledby='grid-title'>
      <h2 id='grid-title' className={s.heading}>
        {t('grid.heading', { name: regionName })}
      </h2>

      <div className={s.toolbar}>
        <SearchInput
          type='search'
          rootClassName={s.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('grid.search')}
          aria-label={t('grid.search')}
        />
        <div className={s.actions}>
          <Button icon='plus' onClick={onAdd}>
            {t('grid.add')}
          </Button>
          {featureEnabled('importDocx') && (
            <ImportDocxButton
              onImported={(rows) => {
                setQuery('');
                draft.append(rows);
              }}
              onMessage={(text, tone) => setMessage({ text, tone })}
            />
          )}
          {featureEnabled('exportDocx') && <PrintDocxLink code={code} dirty={draft.dirty} />}
          {draft.dirty && (
            <Button
              icon='undo'
              onClick={() => {
                draft.reset();
                setMessage(null);
              }}
            >
              {t('grid.reset')}
            </Button>
          )}
          <Button variant='primary' icon='check' disabled={!draft.dirty || draft.errorCount > 0 || save.isPending} onClick={onSave}>
            {t('grid.save')}
          </Button>
        </div>
      </div>

      <p className={s.status} data-tone={status?.tone} role='status' aria-live='polite'>
        {status?.text}
      </p>

      <div className={s.scroll} tabIndex={0} aria-label={t('grid.caption', { name: regionName })}>
        <SupplierTable
          caption={t('grid.caption', { name: regionName })}
          rows={visible}
          errors={draft.errors}
          onChange={(key, field, value) => {
            setMessage(null);
            draft.setCell(key, field, value);
          }}
          onRevert={draft.revertCell}
          onRemove={draft.remove}
        />
      </div>
      {!draft.rows.length && <p className={s.empty}>{t('grid.empty')}</p>}
      {draft.rows.length > 0 && !visible.length && <p className={s.empty}>{t('grid.noMatch')}</p>}
    </GlassCard>
  );
}
