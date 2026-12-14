import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { MemberDecision, PendingMembersResponse } from "@/types/api";

// Заявки на приєднання; доступні власнику й керуючим
export function usePendingMembers() {
  return useQuery({
    queryKey: ["members", "pending"],
    queryFn: () => apiFetch<PendingMembersResponse>("/members/pending"),
  });
}

export function useReviewMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: MemberDecision }) =>
      apiFetch<{ id: string }>(`/members/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    // Оновлюємо список заявок і лічильник на головній
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["members"] }),
        queryClient.invalidateQueries({ queryKey: ["home"] }),
      ]),
  });
}

// Видалити акаунт іншого учасника; пароль — того, хто видаляє
export function useRemoveMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      apiFetch<{ deleted: true }>(`/members/${id}/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      }),
    // Список учасників у налаштуваннях і лічильник заявок на головній
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["settings"] }),
        queryClient.invalidateQueries({ queryKey: ["members"] }),
        queryClient.invalidateQueries({ queryKey: ["home"] }),
      ]),
  });
}
