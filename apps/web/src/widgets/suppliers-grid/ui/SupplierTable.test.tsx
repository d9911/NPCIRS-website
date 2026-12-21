// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { emptyDraft, validateRow } from '@/entities/supplier';
import { localeStore } from '@/shared/i18n';

import { SupplierTable } from './SupplierTable';

afterEach(cleanup);

test('marks a bad INN, edits a cell and deletes a row', () => {
  localeStore.set('en');
  const row = { ...emptyDraft(), name: 'Blood centre', inn: '1234567890' };
  const onChange = vi.fn();
  const onRemove = vi.fn();
  render(
    <SupplierTable
      caption='Capacity'
      rows={[{ row, n: 1 }]}
      errors={new Map([[row.key, validateRow(row)]])}
      onChange={onChange}
      onRevert={vi.fn()}
      onRemove={onRemove}
    />,
  );

  const inn = screen.getByLabelText('INN, row 1');
  expect(inn.getAttribute('aria-invalid')).toBe('true');
  expect(screen.getByLabelText('Name, row 1').getAttribute('aria-invalid')).toBe('false');

  fireEvent.change(screen.getByLabelText('Fresh frozen plasma: Max vol., thousand l, row 1'), { target: { value: '2,5' } });
  expect(onChange).toHaveBeenCalledWith(row.key, 'plasmaMax', '2,5');

  fireEvent.click(screen.getByRole('button', { name: 'Delete row 1' }));
  expect(onRemove).toHaveBeenCalledWith(row.key);
});
