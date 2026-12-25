import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, jsonRequest } from "@/lib/api";
import { getCurrentMonth } from "@/lib/format";
import type {
  BudgetItemType,
  BudgetRow,
  MemberRole,
  SettingsData,
} from "@/types/api";

type ItemInput = { title: string; amount: number };
// day: null вимикає дату разом із нагадуваннями
type ScheduleInput = Pick<BudgetRow, "day" | "remindApp" | "remindEmail">;
type IdResponse = { id: string };

export function useSettings({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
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
    mutationFn: (item: ItemInput & ScheduleInput & { type: BudgetItemType }) =>
      apiFetch<IdResponse>("/budget-items", jsonRequest("POST", item)),
    onSuccess: invalidate,
  });
}

export function useUpdateBudgetItem() {
  const invalidate = useInvalidateSettings();

  return useMutation({
    mutationFn: ({ id, ...item }: ItemInput & ScheduleInput & { id: string }) =>
      apiFetch<IdResponse>(`/budget-items/${id}`, jsonRequest("PATCH", item)),
    onSuccess: invalidate,
  });
}

// «Сплачено» / «Отримано». Позначка міняється одразу, а якщо сервер не зберіг,
// список повертається до попереднього стану
export function useSetBudgetItemPaid() {
  const queryClient = useQueryClient();
  const queryKey = ["settings"];

  return useMutation({
    mutationFn: ({ id, paid }: { id: string; paid: boolean }) =>
      apiFetch<IdResponse>(
        `/budget-items/${id}/paid`,
        jsonRequest("PATCH", { paid }),
      ),
    onMutate: async ({ id, paid }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<SettingsData>(queryKey);
      const paidMonth = paid ? getCurrentMonth() : null;
      const mark = (rows: BudgetRow[]): BudgetRow[] =>
        rows.map((row) => (row.id === id ? { ...row, paidMonth } : row));

      if (previous) {
        queryClient.setQueryData<SettingsData>(queryKey, {
          ...previous,
          income: mark(previous.income),
          fixed: mark(previous.fixed),
        });
      }

      return { previous };
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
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
