/** API origin. Empty string means same origin: Vite dev server and nginx proxy /api. */
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
