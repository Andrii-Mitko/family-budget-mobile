import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { IncomeOverview, IncomeUpdate, NewIncome } from "@/types/api";

// Доходи поточного місяця з підказками назв
export function useIncome() {
  return useQuery({
    queryKey: ["income"],
    queryFn: () => apiFetch<IncomeOverview>("/income"),
  });
}

// Після зміни доходів оновлюємо і список, і ліміт на головному екрані
function useInvalidateIncome() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["income"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
    ]);
}

export function useAddIncome() {
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationFn: (income: NewIncome) =>
      apiFetch<{ id: string }>("/income", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      }),
    onSuccess: invalidate,
  });
}

export function useDeleteIncome() {
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ id: string }>(`/income/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useUpdateIncome(id: string) {
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationFn: (income: IncomeUpdate) =>
      apiFetch<{ id: string }>(`/income/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      }),
    onSuccess: invalidate,
  });
}
