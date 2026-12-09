import { ApiRequestError } from "@/lib/api";

// Тексти для кодів помилок API; тексти ті самі, що й у messages/uk.json вебу
const MESSAGES: Record<string, string> = {
  validation: "Перевірте введені дані",
  futureDate: "Дата не може бути в майбутньому",
  closed: "Цей місяць закрито, його можна лише переглядати",
  ownerOnly: "Попередній місяць може змінювати лише глава сім’ї",
  notAuthor: "Недостатньо прав для цієї дії",
  categoryNotFound: "Категорію не знайдено",
  expenseNotFound: "Витрату не знайдено",
  incomeNotFound: "Дохід не знайдено",
  carryoverReadonly: "Перенос залишку не редагується, його можна лише видалити",
  tooManyRequests: "Забагато спроб. Спробуйте пізніше",
  unknown: "Щось пішло не так. Спробуйте ще раз",
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return MESSAGES[error.code] ?? MESSAGES.unknown;
  }

  // fetch падає з TypeError, коли сервер недоступний
  return "Немає зв’язку з сервером. Перевірте інтернет";
}
