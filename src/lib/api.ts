import { authClient } from "@/lib/auth-client";
import { API_URL, LANGUAGE } from "@/lib/config";
import type { ApiErrorBody } from "@/types/api";

// Помилка з кодом від сервера: unauthorized, pending, validation тощо
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
  ) {
    super(code);
  }
}

const isErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { code?: unknown }).code === "string";

// Запит до /api/v1 з cookie сесії, яку зберіг плагін Better Auth
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const cookie = await authClient.getCookie();

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    credentials: "omit",
    headers: {
      Accept: "application/json",
      "Accept-Language": LANGUAGE,
      ...(cookie ? { cookie } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);

    throw new ApiRequestError(
      response.status,
      isErrorBody(body) ? body.code : "unknown",
    );
  }

  return (await response.json()) as T;
}
