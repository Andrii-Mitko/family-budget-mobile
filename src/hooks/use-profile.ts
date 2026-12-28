import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiSend, jsonRequest } from "@/lib/api";
import { currentMemberSchema } from "@/lib/api-schema";
import { uploadFile } from "@/lib/upload";
import type { AvatarPreset } from "@/types/api";

// Поточний учасник: ім'я в сім'ї, аватар, роль, статус
export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => apiGet("/me", currentMemberSchema),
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
      apiSend("/profile", jsonRequest("PATCH", { displayName })),
    onSuccess: invalidate,
  });
}

export function useSetPresetAvatar() {
  const invalidate = useInvalidateProfile();

  return useMutation({
    mutationFn: (preset: AvatarPreset) =>
      apiSend("/profile/avatar", jsonRequest("PATCH", { preset })),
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
      uploadFile({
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
    mutationFn: () => apiSend("/profile/avatar", { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password: string) =>
      apiSend("/account/delete", jsonRequest("POST", { password })),
  });
}
