import { expect, test } from 'vitest';

import { isValidInn } from './inn.js';

test('accepts INNs with a correct control digit', () => {
  expect(isValidInn('7707083893')).toBe(true);
  expect(isValidInn('7736050003')).toBe(true);
});

test('rejects wrong length, letters and a broken control digit', () => {
  expect(isValidInn('770708389')).toBe(false);
  expect(isValidInn('77070838931')).toBe(false);
  expect(isValidInn('77070838a3')).toBe(false);
  expect(isValidInn('7707083894')).toBe(false);
});
