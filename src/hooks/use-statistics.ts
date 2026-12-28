import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { statisticsSchema } from "@/lib/api-schema";

// path будує buildStatisticsPath; кожен період і фільтр кешується окремо
export function useStatistics(path: string) {
  return useQuery({
    queryKey: ["statistics", path],
    queryFn: () => apiGet(path, statisticsSchema),
    // Поки вантажиться новий період, на екрані лишаються попередні цифри
    placeholderData: keepPreviousData,
  });
}
