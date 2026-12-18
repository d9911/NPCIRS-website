import { createPersistentStore, oneOf } from './persistent-store';

export const THEMES = ['dark', 'light'] as const;
export type Theme = (typeof THEMES)[number];

const prefersLight = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches;

export const themeStore = createPersistentStore<Theme>('npcirs:theme', prefersLight ? 'light' : 'dark', oneOf(THEMES));
