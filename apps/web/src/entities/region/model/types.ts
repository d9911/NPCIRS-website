export type Region = {
  code: string;
  name: string;
  /** p02: genitive form for subjects, short name for federal bodies. */
  shortName: string | null;
  kind: 'subject' | 'federal';
  suppliers: number;
};
