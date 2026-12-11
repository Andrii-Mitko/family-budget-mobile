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
