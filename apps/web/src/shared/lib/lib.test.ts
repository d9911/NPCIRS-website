import { expect, test } from 'vitest';

import { formatNumber, isValidDecimal } from './decimal';
import { isValidInn } from './inn';

test('INN control digit', () => {
  expect(isValidInn('7707083893')).toBe(true);
  expect(isValidInn('7707083894')).toBe(false);
  expect(isValidInn('770708389')).toBe(false);
});

test('decimals follow NUMERIC(17,6)', () => {
  expect(isValidDecimal('12,5')).toBe(true);
  expect(isValidDecimal('1 234.123456')).toBe(true);
  expect(isValidDecimal('-1')).toBe(false);
  expect(isValidDecimal('1.1234567')).toBe(false);
  expect(isValidDecimal('abc')).toBe(false);
});

test('numbers are formatted for the locale', () => {
  expect(formatNumber('1234.5', 'en')).toBe('1,234.5');
  expect(formatNumber(null, 'en')).toBe('—');
});
