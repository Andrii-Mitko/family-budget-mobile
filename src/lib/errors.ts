import { getMessages } from "@/i18n";
import { ApiRequestError, ApiResponseError } from "@/lib/api";

// Тексти для кодів помилок API; ті самі, що й у messages вебу
export function getErrorMessage(error: unknown): string {
  const { errors } = getMessages();

  if (error instanceof ApiRequestError) {
    return errors[error.code] ?? errors.unknown;
  }

  if (error instanceof ApiResponseError) {
    return errors.invalidResponse;
  }

  // fetch падає з TypeError, коли сервер недоступний
  return errors.network;
}
