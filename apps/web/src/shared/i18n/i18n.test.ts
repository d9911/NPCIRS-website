import { expect, test } from 'vitest';

import { translate } from './i18n';

test('interpolates variables', () => {
  expect(translate('ru', 'regions.count', { n: 3 })).toBe('Организаций: 3');
  expect(translate('ko', 'grid.delete', { n: 2 })).toBe('2행 삭제');
});
