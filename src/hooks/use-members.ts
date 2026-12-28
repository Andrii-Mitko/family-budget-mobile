import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiSend, jsonRequest } from "@/lib/api";
import { pendingMembersSchema } from "@/lib/api-schema";
import type { MemberDecision } from "@/types/api";

// Заявки на приєднання; доступні власнику й керуючим
export function usePendingMembers() {
  return useQuery({
    queryKey: ["members", "pending"],
    queryFn: () => apiGet("/members/pending", pendingMembersSchema),
  });
}

export function useReviewMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: MemberDecision }) =>
      apiSend(`/members/${id}`, jsonRequest("PATCH", { status })),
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
      apiSend(`/members/${id}/delete`, jsonRequest("POST", { password })),
    // Список учасників у налаштуваннях і лічильник заявок на головній
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["settings"] }),
        queryClient.invalidateQueries({ queryKey: ["members"] }),
        queryClient.invalidateQueries({ queryKey: ["home"] }),
      ]),
  });
}
