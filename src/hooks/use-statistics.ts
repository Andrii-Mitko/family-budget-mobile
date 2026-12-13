import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { StatisticsResponse } from "@/types/api";

// path будує buildStatisticsPath; кожен період і фільтр кешується окремо
export function useStatistics(path: string) {
  return useQuery({
    queryKey: ["statistics", path],
    queryFn: () => apiFetch<StatisticsResponse>(path),
    // Поки вантажиться новий період, на екрані лишаються попередні цифри
    placeholderData: keepPreviousData,
  });
}
