import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  // Small app: a slice used by one page is still kept as its own slice for clarity.
  { rules: { 'fsd/insignificant-slice': 'off' } },
]);
