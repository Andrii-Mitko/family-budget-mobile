import type { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { getLanguage } from "@/i18n";
import { API_URL, REQUEST_TIMEOUT_MS } from "@/lib/config";
import type { ApiErrorBody } from "@/types/api";

export type FieldErrors = Record<string, string[] | undefined>;

// Скільки розбіжностей назвати у звіті: першої зазвичай досить
const MAX_REPORTED_ISSUES = 5;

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

// Сервер відповів, але не в тому вигляді, якого чекає ця версія застосунку.
// У тексті лише назви полів, без сум і імен: він потрапляє у звіт про збої
export class ApiResponseError extends Error {
  constructor(path: string, issues: string[]) {
    super(`Відповідь ${path} не збігається зі схемою: ${issues.join("; ")}`);
    this.name = "ApiResponseError";
  }
}

export const isErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { code?: unknown }).code === "string";

// Успішна відповідь /api/v1 завжди JSON. Сторінка від Wi-Fi в готелі теж має
// статус 200, але це не наш сервер, і запис він не зберіг
const isJson = (response: Response): boolean =>
  response.headers.get("content-type")?.includes("application/json") ?? false;

// Запит до /api/v1 з cookie сесії, яку зберіг плагін Better Auth
async function request(path: string, init?: RequestInit): Promise<Response> {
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

  if (!isJson(response)) {
    throw new ApiRequestError(response.status, "unknown");
  }

  return response;
}

// Прочитати дані. Відповідь звіряється зі схемою, тож екран отримує або те,
// чого чекає, або зрозумілу помилку, а не undefined посеред списку
export async function apiGet<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
): Promise<z.infer<Schema>> {
  const response = await request(path);
  const result = schema.safeParse(await response.json());

  if (!result.success) {
    throw new ApiResponseError(
      path.split("?")[0],
      result.error.issues
        .slice(0, MAX_REPORTED_ISSUES)
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`),
    );
  }

  return result.data;
}

// Змінити дані. Тіло успішної відповіді не перевіряємо: запис уже збережено,
// а помилка через зайве поле змусила б людину додати його вдруге
export async function apiSend(path: string, init: RequestInit): Promise<void> {
  await request(path, init);
}

// Параметри запиту з JSON-тілом для apiSend
export const jsonRequest = (
  method: "POST" | "PATCH",
  body: unknown,
): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
