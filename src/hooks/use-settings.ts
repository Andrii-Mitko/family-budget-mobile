import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { BudgetItemType, MemberRole, SettingsData } from "@/types/api";

type ItemInput = { title: string; amount: number };
type IdResponse = { id: string };

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => apiFetch<SettingsData>("/settings"),
  });
}

// Постійні статті змінюють ліміт і перенос залишку, тому оновлюємо й головну
function useInvalidateSettings() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
      queryClient.invalidateQueries({ queryKey: ["income"] }),
    ]);
}

const jsonRequest = (method: "POST" | "PATCH", body: unknown) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function useRegenerateInviteCode() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: () =>
      apiFetch<{ inviteCode: string }>("/settings/invite-code", {
        method: "POST",
      }),
    onSuccess: invalidate,
  });
}

export function useSetMemberRole() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: ({
      id,
      role,
    }: {
      id: string;
      role: Exclude<MemberRole, "owner">;
    }) =>
      apiFetch<IdResponse>(
        `/members/${id}/role`,
        jsonRequest("PATCH", { role }),
      ),
    onSuccess: invalidate,
  });
}

export function useAddBudgetItem() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: (item: ItemInput & { type: BudgetItemType }) =>
      apiFetch<IdResponse>("/budget-items", jsonRequest("POST", item)),
    onSuccess: invalidate,
  });
}

export function useUpdateBudgetItem() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: ({ id, ...item }: ItemInput & { id: string }) =>
      apiFetch<IdResponse>(`/budget-items/${id}`, jsonRequest("PATCH", item)),
    onSuccess: invalidate,
  });
}

export function useDeleteBudgetItem() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<IdResponse>(`/budget-items/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

// Стаття минулого місяця: змінюється знімок, перенос залишку перерахується
export function useUpdatePreviousItem() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: ({ id, ...item }: ItemInput & { id: string }) =>
      apiFetch<IdResponse>(
        `/budget-items/previous/${id}`,
        jsonRequest("PATCH", item),
      ),
    onSuccess: invalidate,
  });
}
