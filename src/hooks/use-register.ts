import { useMutation } from "@tanstack/react-query";
import { ApiRequestError, isErrorBody } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { API_URL, LANGUAGE } from "@/lib/config";
import type { RegisterBody, RegisterResponse } from "@/types/api";

// Через authClient.$fetch, а не звичайний fetch: плагін Better Auth збереже
// cookie сесії з відповіді, і застосунок одразу відкриє головний екран
async function register(body: RegisterBody): Promise<RegisterResponse> {
  const { data, error } = await authClient.$fetch<RegisterResponse>(
    `${API_URL}/api/v1/register`,
    {
      method: "POST",
      body,
      headers: { "Accept-Language": LANGUAGE },
    },
  );

  if (error) {
    throw new ApiRequestError(
      error.status,
      isErrorBody(error) ? error.code : "unknown",
      isErrorBody(error) ? error.fieldErrors : undefined,
    );
  }

  return data;
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}
