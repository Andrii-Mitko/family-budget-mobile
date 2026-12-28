import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { homeSchema } from "@/lib/api-schema";

// Дані головного екрана; кеш і повторні запити бере на себе TanStack Query
export function useHome() {
  return useQuery({
    queryKey: ["home"],
    queryFn: () => apiGet("/home", homeSchema),
  });
}
