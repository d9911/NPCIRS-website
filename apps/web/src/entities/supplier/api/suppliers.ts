import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, http } from '@/shared/api';
import { API_URL } from '@/shared/config';

import { toPayload } from '../model/draft';

import type { DraftRow, Field, Supplier, SupplyStats } from '../model/types';

const suppliersKey = (code: string) => ['suppliers', code] as const;
const statsKey = ['stats'] as const;

export const useSuppliers = (code: string) => useQuery({ queryKey: suppliersKey(code), queryFn: () => http<Supplier[]>(`/regions/${code}/suppliers`) });

export function useSaveSuppliers(code: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (rows: DraftRow[]) => http<Supplier[]>(`/regions/${code}/suppliers`, { method: 'PUT', body: JSON.stringify({ rows: rows.map(toPayload) }) }),
    onSuccess: (saved) => {
      client.setQueryData(suppliersKey(code), saved);
      // Organization counts in the region list and the dashboard change with every save.
      void client.invalidateQueries({ queryKey: ['regions'] });
      void client.invalidateQueries({ queryKey: statsKey });
    },
  });
}

export async function importSuppliersDocx(file: File) {
  const res = await fetch(`${API_URL}/api/suppliers/import`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file });
  const body = (await res.json().catch(() => null)) as { error?: string; rows?: Partial<Record<Field, string>>[]; skipped?: number } | null;
  if (!res.ok || !body?.rows) throw new ApiError(res.status, body?.error ?? res.statusText);
  return { rows: body.rows, skipped: body.skipped ?? 0 };
}

export const exportDocxUrl = (code: string) => `${API_URL}/api/regions/${code}/suppliers/export.docx`;

export const useSupplyStats = () => useQuery({ queryKey: statsKey, queryFn: () => http<SupplyStats>('/stats') });
