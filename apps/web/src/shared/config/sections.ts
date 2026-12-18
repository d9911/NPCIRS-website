/** Sections of the side menu. Only "mpe" (supply capacity) is built; the rest show a stub page. */
export const SECTIONS = [
  { id: 'oshs', ready: false },
  { id: 'resources', ready: false },
  { id: 'medicinesall', ready: false },
  { id: 'liquid', ready: false },
  { id: 'tasks', ready: false },
  { id: 'redd', ready: false },
  { id: 'extract', ready: false },
  { id: 'medicines', ready: false },
  { id: 'treatment', ready: false },
  { id: 'mpe', ready: true },
  { id: 'nraregister', ready: false },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const SUPPLY_PATH = '/mpe';
