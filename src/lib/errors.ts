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
  invalidInviteCode: "Невірний код сім’ї",
  signUpFailed: "Не вдалося зареєструватись. Можливо, ця пошта вже використана",
  pending: "Заявку ще не підтвердили. Зачекайте, поки керуючий сім’ї її прийме",
  unauthorized: "Сесія завершилась. Увійдіть знову",
  forbidden: "Недостатньо прав для цієї дії",
  notFound: "Запис не знайдено. Можливо, його вже змінили на сайті",
  memberNotFound: "Заявку вже розглянули або її не існує",
  invalidPassword: "Невірний пароль",
  invalidImage: "Файл не є зображенням JPG, PNG або WebP",
  fileTooLarge: "Файл більший за 4 МБ",
  groupExists: "Такий розділ уже є",
  categoryExists: "Така категорія вже є",
  groupNotFound: "Розділ не знайдено. Можливо, його приховали",
  unknown: "Щось пішло не так. Спробуйте ще раз",
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    return MESSAGES[error.code] ?? MESSAGES.unknown;
  }

  // fetch падає з TypeError, коли сервер недоступний
  return "Немає зв’язку з сервером. Перевірте інтернет";
}
