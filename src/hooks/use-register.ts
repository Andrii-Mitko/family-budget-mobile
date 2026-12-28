import { useMutation } from "@tanstack/react-query";
import { ApiRequestError, isErrorBody } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getLanguage } from "@/i18n";
import { API_URL } from "@/lib/config";
import type { RegisterBody } from "@/types/api";

// Сесії у відповіді немає: спершу людина підтверджує пошту за посиланням з листа
async function register(body: RegisterBody): Promise<void> {
  const { error } = await authClient.$fetch(`${API_URL}/api/v1/register`, {
    method: "POST",
    body,
    headers: { "Accept-Language": getLanguage() },
  });

  if (error) {
    throw new ApiRequestError(
      error.status,
      isErrorBody(error) ? error.code : "unknown",
      isErrorBody(error) ? error.fieldErrors : undefined,
    );
  }
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}
