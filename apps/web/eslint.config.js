import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import importX from 'eslint-plugin-import-x';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// FSD: a layer imports only the layers below it; other slices only through their index.ts.
const LAYERS = ['shared', 'entities', 'features', 'widgets', 'pages', 'app'];
const SLICED_LAYERS = ['entities', 'features', 'widgets', 'pages'];

const publicApiOnly = SLICED_LAYERS.map((layer) => ({
  group: [`@/${layer}/*/**`],
  message: 'Import a slice through its index.ts.',
}));

const layerBoundaries = LAYERS.map((layer, index) => {
  const forbidden = LAYERS.slice(index + 1).map((upper) => `@/${upper}/**`);
  if (SLICED_LAYERS.includes(layer)) forbidden.push(`@/${layer}/**`);
  const patterns = [...publicApiOnly];
  if (forbidden.length) {
    patterns.push({
      group: forbidden,
      message: `Layer ${layer} cannot import this module: it is a higher layer or another slice of the same layer.`,
    });
  }
  return { files: [`src/${layer}/**/*.{ts,tsx}`], rules: { 'no-restricted-imports': ['error', { patterns }] } };
});

export default defineConfig([
  globalIgnores(['dist/**', 'coverage/**']),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: { globals: globals.browser },
    plugins: { import: importX },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'unknown', 'parent', 'sibling', 'index', 'object', 'type'],
          'newlines-between': 'always-and-inside-groups',
          pathGroups: [
            { pattern: '@/**', group: 'internal', position: 'after' },
            { pattern: '../**', group: 'parent', position: 'after' },
            { pattern: './**', group: 'sibling', position: 'after' },
          ],
          sortTypesGroup: true,
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: ['**/*.tsx'],
    rules: { 'max-lines': ['error', { max: 500, skipBlankLines: false, skipComments: false }] },
  },
  {
    files: ['src/pages/**/*.tsx'],
    rules: { 'max-lines': ['error', { max: 300, skipBlankLines: false, skipComments: false }] },
  },
  ...layerBoundaries,
  prettierRecommended,
]);
