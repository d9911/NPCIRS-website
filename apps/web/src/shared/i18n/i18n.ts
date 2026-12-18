import { createPersistentStore, oneOf } from '@/shared/lib';

import { en, type Dictionary } from './locales/en';
import { es } from './locales/es';
import { ko } from './locales/ko';
import { ru } from './locales/ru';

export const LOCALES = ['en', 'ru', 'es', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];
export type MessageKey = keyof Dictionary;

export const LOCALE_NAMES = { en: 'English', ru: 'Русский', es: 'Español', ko: '한국어' } as const satisfies Record<Locale, string>;

const DICTIONARIES: Record<Locale, Dictionary> = { en, ru, es, ko };

const browserLocale = typeof navigator === 'undefined' ? 'ru' : navigator.language.slice(0, 2);

export const localeStore = createPersistentStore<Locale>('npcirs:locale', oneOf(LOCALES)(browserLocale) ? browserLocale : 'ru', oneOf(LOCALES));

export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>) {
  const text = DICTIONARIES[locale][key];
  return vars ? text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : text;
}

export function useT() {
  const locale = localeStore.use();
  return (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars);
}

export const useLocale = localeStore.use;
