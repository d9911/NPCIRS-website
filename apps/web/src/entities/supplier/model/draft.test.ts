import { expect, test } from 'vitest';

import { emptyDraft, matchesQuery, sameRows, toDraft, validateRow } from './draft';

const supplier = {
  id: 7,
  name: 'Центр крови',
  address: 'г. Казань',
  inn: '7707083893',
  plasmaMax: '12.5',
  plasmaPrice: null,
  rbcMax: null,
  rbcPrice: null,
  immunoglobulinMax: null,
  immunoglobulinPrice: null,
  albuminMax: null,
  albuminPrice: null,
};

test('a saved supplier becomes a draft of strings', () => {
  expect(toDraft(supplier)).toMatchObject({ key: 'id-7', id: 7, plasmaMax: '12.5', plasmaPrice: '' });
});

test('validation flags each bad cell and lets empty optional cells pass', () => {
  expect(validateRow({ ...emptyDraft(), name: 'Org' })).toEqual({});
  expect(validateRow({ ...emptyDraft(), inn: '123', plasmaMax: '-1', albuminPrice: '1,5' })).toEqual({
    name: 'error.name',
    inn: 'error.inn',
    plasmaMax: 'error.number',
  });
});

test('changes are detected, keys are ignored', () => {
  const a = [toDraft(supplier)];
  expect(sameRows(a, [{ ...a[0]!, key: 'other' }])).toBe(true);
  expect(sameRows(a, [{ ...a[0]!, name: 'x' }])).toBe(false);
});

test('search looks at name, address and INN', () => {
  const row = toDraft(supplier);
  expect(matchesQuery(row, 'казань')).toBe(true);
  expect(matchesQuery(row, '770708')).toBe(true);
  expect(matchesQuery(row, 'москва')).toBe(false);
});
