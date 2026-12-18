import { NUMBER_FIELDS, PRODUCTS, TEXT_FIELDS, type DraftRow, type Field, type Product } from '@/entities/supplier';
import { useT, type MessageKey } from '@/shared/i18n';
import { Button } from '@/shared/ui';

import s from './SuppliersGrid.module.scss';

import type { KeyboardEvent } from 'react';

type Props = {
  caption: string;
  rows: { row: DraftRow; n: number }[];
  errors: Map<string, Partial<Record<Field, MessageKey>>>;
  onChange: (key: string, field: Field, value: string) => void;
  onRevert: (key: string, field: Field) => void;
  onRemove: (key: string) => void;
};

const TEXT_LABELS = { name: 'grid.name', address: 'grid.address', inn: 'grid.inn' } as const;

/** Enter moves to the same column one row down, like a spreadsheet. */
function moveDown(e: KeyboardEvent<HTMLInputElement>) {
  const cell = e.currentTarget.closest('td');
  const row = cell?.parentElement;
  const index = cell ? [...row!.children].indexOf(cell) : -1;
  const below = row?.nextElementSibling?.children[index]?.querySelector('input');
  if (below) {
    e.preventDefault();
    below.focus();
    below.select();
  }
}

export function SupplierTable({ caption, rows, errors, onChange, onRevert, onRemove }: Props) {
  const t = useT();
  const label = (f: Field) => {
    if (f === 'name' || f === 'address' || f === 'inn') return t(TEXT_LABELS[f]);
    const product = f.replace(/(Max|Price)$/, '') as Product;
    return `${t(`product.${product}`)}: ${t(f.endsWith('Max') ? 'grid.max' : 'grid.price')}`;
  };

  const input = (row: DraftRow, n: number, field: Field) => {
    const error = errors.get(row.key)?.[field];
    const errorId = `${row.key}-${field}-error`;
    return (
      <td key={field} className={s[field] ?? s.num}>
        <input
          value={row[field]}
          inputMode={field === 'inn' ? 'numeric' : field in TEXT_LABELS ? undefined : 'decimal'}
          maxLength={field === 'inn' ? 10 : 1000}
          aria-label={t('grid.cell', { column: label(field), n })}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          title={error ? t(error) : undefined}
          onChange={(e) => onChange(row.key, field, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') moveDown(e);
            if (e.key === 'Escape') onRevert(row.key, field);
          }}
        />
        {error && (
          <span id={errorId} className='visually-hidden'>
            {t(error)}
          </span>
        )}
      </td>
    );
  };

  return (
    <table className={s.table}>
      <caption className='visually-hidden'>{caption}</caption>
      <thead>
        <tr>
          <th scope='col' rowSpan={2} className={s.n}>
            {t('grid.n')}
          </th>
          <th scope='colgroup' colSpan={3}>
            {t('grid.org')}
          </th>
          {PRODUCTS.map((p) => (
            <th key={p} scope='colgroup' colSpan={2} className={s.product}>
              {t(`product.${p}`)}
            </th>
          ))}
          <th scope='col' rowSpan={2} className={s.actions}>
            <span className='visually-hidden'>{t('grid.actions')}</span>
          </th>
        </tr>
        <tr>
          {TEXT_FIELDS.map((f) => (
            <th key={f} scope='col'>
              {t(TEXT_LABELS[f])}
            </th>
          ))}
          {PRODUCTS.flatMap((p) => [
            <th key={`${p}Max`} scope='col' className={s.sub}>
              {t('grid.max')}
            </th>,
            <th key={`${p}Price`} scope='col' className={s.sub}>
              {t('grid.price')}
            </th>,
          ])}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ row, n }) => (
          <tr key={row.key} data-key={row.key}>
            <td className={s.n}>{n}</td>
            {TEXT_FIELDS.map((f) => input(row, n, f))}
            {NUMBER_FIELDS.map((f) => input(row, n, f))}
            <td className={s.actions}>
              <Button icon='trash' aria-label={t('grid.delete', { n })} title={t('grid.delete', { n })} onClick={() => onRemove(row.key)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
