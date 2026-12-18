import { useRef, useState } from 'react';

import { fromImported, importSuppliersDocx, type DraftRow } from '@/entities/supplier';
import { useT } from '@/shared/i18n';
import { buttonClass, Icon } from '@/shared/ui';

type Props = { onImported: (rows: DraftRow[]) => void; onMessage: (text: string, tone: 'info' | 'error') => void };

/** "Load from Word": the API parses the file, the rows land in the grid as unsaved. */
export function ImportDocxButton({ onImported, onMessage }: Props) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const onChange = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const { rows } = await importSuppliersDocx(file);
      if (rows.length) {
        onImported(rows.map(fromImported));
        onMessage(t('grid.imported', { n: rows.length }), 'info');
      } else onMessage(t('grid.importEmpty'), 'error');
    } catch (err) {
      onMessage(t('grid.importError', { error: err instanceof Error ? err.message : String(err) }), 'error');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <label className={buttonClass()} aria-disabled={busy}>
      <Icon name='upload' />
      {t('grid.import')}
      <input
        ref={input}
        type='file'
        accept='.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        className='visually-hidden'
        disabled={busy}
        onChange={(e) => void onChange(e.target.files?.[0])}
      />
    </label>
  );
}
