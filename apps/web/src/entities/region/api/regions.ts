import { useQuery } from '@tanstack/react-query';

import { http } from '@/shared/api';

import type { Region } from '../model/types';

export const regionsQueryKey = ['regions'] as const;

export const useRegions = () => useQuery({ queryKey: regionsQueryKey, queryFn: () => http<Region[]>('/regions'), staleTime: 60_000 });
