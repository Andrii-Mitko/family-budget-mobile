import { authClient } from "@/lib/auth-client";
import { getLanguage } from "@/i18n";
import { API_URL, REQUEST_TIMEOUT_MS } from "@/lib/config";
import type { ApiErrorBody } from "@/types/api";

export type FieldErrors = Record<string, string[] | undefined>;

// Помилка з кодом від сервера: unauthorized, pending, validation тощо
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    // Для code === "validation": тексти помилок під кожним полем
    public readonly fieldErrors: FieldErrors = {},
  ) {
    super(code);
  }
}

export const isErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { code?: unknown }).code === "string";

// Запит до /api/v1 з cookie сесії, яку зберіг плагін Better Auth
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const cookie = await authClient.getCookie();

  // Обриваємо запит, якщо сервер мовчить; помилку покаже getErrorMessage
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/v1${path}`, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      headers: {
        Accept: "application/json",
        "Accept-Language": getLanguage(),
        ...(cookie ? { cookie } : {}),
        ...init?.headers,
      },
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);

    throw new ApiRequestError(
      response.status,
      isErrorBody(body) ? body.code : "unknown",
      isErrorBody(body) ? body.fieldErrors : undefined,
    );
  }

  return (await response.json()) as T;
}

// Параметри запиту з JSON-тілом для apiFetch
export const jsonRequest = (
  method: "POST" | "PATCH",
  body: unknown,
): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
