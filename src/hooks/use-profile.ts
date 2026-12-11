import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/lib/upload";
import type { AvatarPreset, CurrentMember } from "@/types/api";

type AvatarResponse = { avatar: string | null };

// Поточний учасник: ім'я в сім'ї, аватар, роль, статус
export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<CurrentMember>("/me"),
  });
}

// Після змін профілю оновлюємо його самого і списки, де видно ім'я автора
function useInvalidateProfile() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["me"] }),
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
      queryClient.invalidateQueries({ queryKey: ["income"] }),
    ]);
}

export function useUpdateDisplayName() {
  const invalidate = useInvalidateProfile();

  return useMutation({
    mutationFn: (displayName: string) =>
      apiFetch<{ displayName: string }>("/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      }),
    onSuccess: invalidate,
  });
}

export function useSetPresetAvatar() {
  const invalidate = useInvalidateProfile();

  return useMutation({
    mutationFn: (preset: AvatarPreset) =>
      apiFetch<AvatarResponse>("/profile/avatar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preset }),
      }),
    onSuccess: invalidate,
  });
}

type PickedPhoto = {
  uri: string;
  mimeType: string;
};

export function useUploadAvatar() {
  const invalidate = useInvalidateProfile();

  return useMutation({
    mutationFn: (photo: PickedPhoto) =>
      uploadFile<AvatarResponse>({
        path: "/profile/avatar",
        fileUri: photo.uri,
        fieldName: "avatar",
        mimeType: photo.mimeType,
      }),
    onSuccess: invalidate,
  });
}

export function useRemoveAvatar() {
  const invalidate = useInvalidateProfile();

  return useMutation({
    mutationFn: () =>
      apiFetch<AvatarResponse>("/profile/avatar", { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password: string) =>
      apiFetch<{ deleted: true }>("/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      }),
  });
}
