import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { HomeResponse } from "@/types/api";

// Дані головного екрана; кеш і повторні запити бере на себе TanStack Query
export function useHome() {
  return useQuery({
    queryKey: ["home"],
    queryFn: () => apiFetch<HomeResponse>("/home"),
  });
}
