import { expect, test } from 'vitest';

import { SupplierInput, trimDecimal } from './supplier.js';

test('numbers accept a comma and spaces, empty cells become null', () => {
  const row = SupplierInput.parse({ name: ' Org ', plasmaMax: '1 234,5', plasmaPrice: '', inn: '' });
  expect(row).toMatchObject({ name: 'Org', plasmaMax: '1234.5', plasmaPrice: null, inn: null, address: null, rbcMax: null });
});

test('numbers outside NUMERIC(17,6) or below zero are rejected', () => {
  expect(SupplierInput.safeParse({ name: 'Org', plasmaMax: '-1' }).success).toBe(false);
  expect(SupplierInput.safeParse({ name: 'Org', plasmaMax: '1.1234567' }).success).toBe(false);
  expect(SupplierInput.safeParse({ name: 'Org', plasmaMax: '123456789012' }).success).toBe(false);
  expect(SupplierInput.safeParse({ name: 'Org', plasmaMax: '12345678901.123456' }).success).toBe(true);
});

test('a name is required', () => {
  expect(SupplierInput.safeParse({ name: '  ' }).success).toBe(false);
});

test('trimDecimal drops the padding pg adds', () => {
  expect(trimDecimal('12.500000')).toBe('12.5');
  expect(trimDecimal('3.000000')).toBe('3');
  expect(trimDecimal('40')).toBe('40');
  expect(trimDecimal(null)).toBe(null);
});
