import { useSyncExternalStore } from 'react';

export function createPersistentStore<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  let value = initial;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (isValid(saved)) value = saved;
  } catch {
    // corrupted or unavailable storage: keep the default
  }
  const listeners = new Set<() => void>();

  const get = () => value;
  const set = (next: T | ((prev: T) => T)) => {
    value = typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // private mode: the value still lives for this session
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  const use = () => useSyncExternalStore(subscribe, get, get);

  return { get, set, use };
}

export const oneOf =
  <const T extends readonly string[]>(options: T) =>
  (v: unknown): v is T[number] =>
    typeof v === 'string' && options.includes(v);
