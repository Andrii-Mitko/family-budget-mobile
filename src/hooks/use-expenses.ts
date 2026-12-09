import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { ExpensesTodayResponse, NewExpense } from "@/types/api";

const TODAY_KEY = ["expenses", "today"] as const;

// Категорії для вибору й сьогоднішні витрати
export function useTodayExpenses() {
  return useQuery({
    queryKey: TODAY_KEY,
    queryFn: () => apiFetch<ExpensesTodayResponse>("/expenses/today"),
  });
}

// Після зміни витрат оновлюємо і список, і ліміт на головному екрані
function useInvalidateBudget() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
    ]);
}

export function useAddExpense() {
  const invalidate = useInvalidateBudget();

  return useMutation({
    mutationFn: (expense: NewExpense) =>
      apiFetch<{ id: string }>("/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      }),
    onSuccess: invalidate,
  });
}

export function useDeleteExpense() {
  const invalidate = useInvalidateBudget();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ id: string }>(`/expenses/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}
