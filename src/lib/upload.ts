import { File, UploadType } from "expo-file-system";
import { ApiRequestError, isErrorBody } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getLanguage } from "@/i18n";
import { API_URL } from "@/lib/config";

type UploadParams = {
  // Шлях після /api/v1, наприклад "/profile/avatar"
  path: string;
  // uri файлу на телефоні (наприклад, з вибору фото)
  fileUri: string;
  fieldName: string;
  mimeType: string;
};

const parseJson = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

// Файли відправляємо нативним завантаженням Expo: fetch з FormData на Android
// обривається ще на телефоні й до сервера не доходить
export async function uploadFile({
  path,
  fileUri,
  fieldName,
  mimeType,
}: UploadParams): Promise<void> {
  const cookie = await authClient.getCookie();

  const result = await new File(fileUri).upload(`${API_URL}/api/v1${path}`, {
    httpMethod: "POST",
    uploadType: UploadType.MULTIPART,
    fieldName,
    mimeType,
    headers: {
      Accept: "application/json",
      "Accept-Language": getLanguage(),
      ...(cookie ? { cookie } : {}),
    },
  });

  const body = parseJson(result.body);

  // Тіло успішної відповіді не читаємо, але це має бути JSON від нашого сервера
  if (result.status < 200 || result.status >= 300 || body === null) {
    throw new ApiRequestError(
      result.status,
      isErrorBody(body) ? body.code : "unknown",
      isErrorBody(body) ? body.fieldErrors : undefined,
    );
  }
}
