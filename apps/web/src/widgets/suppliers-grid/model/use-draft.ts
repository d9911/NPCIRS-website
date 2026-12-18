import { useMemo, useState } from 'react';

import { emptyDraft, sameRows, toDraft, validateRow, type DraftRow, type Field, type Supplier } from '@/entities/supplier';

/** The grid edits a local copy of the saved rows; "Save" sends it whole, "Discard" drops it. */
export function useDraft(saved: Supplier[] | undefined) {
  const savedRows = useMemo(() => (saved ?? []).map(toDraft), [saved]);
  const [draft, setDraft] = useState<DraftRow[] | null>(null);
  const rows = draft ?? savedRows;

  const errors = useMemo(() => new Map(rows.map((r) => [r.key, validateRow(r)])), [rows]);
  const errorCount = [...errors.values()].reduce((n, e) => n + Object.keys(e).length, 0);
  const dirty = draft !== null && !sameRows(draft, savedRows);

  const edit = (next: (rows: DraftRow[]) => DraftRow[]) => setDraft(next(rows));

  return {
    rows,
    errors,
    errorCount,
    dirty,
    setCell: (key: string, field: Field, value: string) => edit((all) => all.map((r) => (r.key === key ? { ...r, [field]: value } : r))),
    /** Escape in a cell: back to what is stored. */
    revertCell: (key: string, field: Field) => {
      const original = savedRows.find((r) => r.key === key);
      edit((all) => all.map((r) => (r.key === key ? { ...r, [field]: original?.[field] ?? '' } : r)));
    },
    add: () => {
      const row = emptyDraft();
      edit((all) => [...all, row]);
      return row.key;
    },
    remove: (key: string) => edit((all) => all.filter((r) => r.key !== key)),
    append: (more: DraftRow[]) => edit((all) => [...all, ...more]),
    reset: () => setDraft(null),
  };
}
