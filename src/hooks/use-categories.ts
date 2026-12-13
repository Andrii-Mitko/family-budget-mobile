import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, jsonRequest } from "@/lib/api";

type IdResponse = { id: string };
// hidden: true, якщо за розділом чи категорією були витрати і їх лише приховано
type RemoveResponse = { id: string; hidden?: boolean };

export type GroupInput = {
  name: string;
  // null — розділ без іконки
  icon: string | null;
};

// Розділи й категорії видно в налаштуваннях і у виборі категорії для витрат
function useInvalidateCategories() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["settings"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
    ]);
}

// Порожній рядок сервер розуміє як «без іконки»
const toGroupBody = ({ name, icon }: GroupInput) => ({
  name,
  icon: icon ?? "",
});

/* ---------- Розділи ---------- */

export function useAddGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (group: GroupInput) =>
      apiFetch<IdResponse>("/groups", jsonRequest("POST", toGroupBody(group))),
    onSuccess: invalidate,
  });
}

export function useUpdateGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({ id, ...group }: GroupInput & { id: string }) =>
      apiFetch<IdResponse>(
        `/groups/${id}`,
        jsonRequest("PATCH", toGroupBody(group)),
      ),
    onSuccess: invalidate,
  });
}

export function useRemoveGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<RemoveResponse>(`/groups/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useRestoreGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<IdResponse>(`/groups/${id}/restore`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

/* ---------- Категорії ---------- */

export function useAddCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (category: { groupId: string; name: string }) =>
      apiFetch<IdResponse>("/categories", jsonRequest("POST", category)),
    onSuccess: invalidate,
  });
}

export function useRenameCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      apiFetch<IdResponse>(`/categories/${id}`, jsonRequest("PATCH", { name })),
    onSuccess: invalidate,
  });
}

export function useRemoveCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<RemoveResponse>(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useRestoreCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<IdResponse>(`/categories/${id}/restore`, { method: "POST" }),
    onSuccess: invalidate,
  });
}
