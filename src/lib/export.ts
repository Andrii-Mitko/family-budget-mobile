import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getLanguage, getMessages } from "@/i18n";
import { ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { API_URL, REQUEST_TIMEOUT_MS } from "@/lib/config";
import { getTodayIso } from "@/lib/format";

// Той самий CSV, що кнопка "Завантажити CSV" на сайті: власник отримує всі дані
// сім'ї, керуючий — усі витрати, учасник — свої. Файл відкриваємо через "Поділитися"
export async function exportCsv(): Promise<void> {
  const cookie = await authClient.getCookie();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/export`, {
      signal: controller.signal,
      credentials: "omit",
      // Мова заголовків CSV: сайт бере її з cookie locale, як для браузера
      headers: {
        cookie: [cookie, `locale=${getLanguage()}`].filter(Boolean).join("; "),
      },
    });
  } finally {
    clearTimeout(timeout);
  }

  // Без сесії сайт перенаправляє на сторінку входу, а не віддає CSV
  const contentType = response.headers.get("content-type") ?? "";

  if (!response.ok || !contentType.includes("text/csv")) {
    throw new ApiRequestError(response.status, "unknown");
  }

  const file = new File(Paths.cache, `family-budget-${getTodayIso()}.csv`);

  if (file.exists) {
    file.delete();
  }

  file.create();
  file.write(await response.text());

  await Sharing.shareAsync(file.uri, {
    mimeType: "text/csv",
    UTI: "public.comma-separated-values-text",
    dialogTitle: getMessages().exportDialog,
  });
}
