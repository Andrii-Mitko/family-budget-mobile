import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiSend, jsonRequest } from "@/lib/api";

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
      apiSend("/groups", jsonRequest("POST", toGroupBody(group))),
    onSuccess: invalidate,
  });
}

export function useUpdateGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({ id, ...group }: GroupInput & { id: string }) =>
      apiSend(`/groups/${id}`, jsonRequest("PATCH", toGroupBody(group))),
    onSuccess: invalidate,
  });
}

export function useRemoveGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) => apiSend(`/groups/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useRestoreGroup() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiSend(`/groups/${id}/restore`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

/* ---------- Категорії ---------- */

export function useAddCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (category: { groupId: string; name: string }) =>
      apiSend("/categories", jsonRequest("POST", category)),
    onSuccess: invalidate,
  });
}

export function useRenameCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      apiSend(`/categories/${id}`, jsonRequest("PATCH", { name })),
    onSuccess: invalidate,
  });
}

export function useRemoveCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiSend(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useRestoreCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (id: string) =>
      apiSend(`/categories/${id}/restore`, { method: "POST" }),
    onSuccess: invalidate,
  });
}
