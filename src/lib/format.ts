import { getIntlLocale } from "@/i18n";

// Форматери дорогі, тому кешуємо по мові й виду
const formatters = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

function getNumberFormat(
  key: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const locale = getIntlLocale();
  const cacheKey = `${locale}:${key}`;
  let formatter = formatters.get(cacheKey);

  if (!(formatter instanceof Intl.NumberFormat)) {
    formatter = new Intl.NumberFormat(locale, options);
    formatters.set(cacheKey, formatter);
  }

  return formatter;
}

function getDateFormat(
  key: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const locale = getIntlLocale();
  const cacheKey = `${locale}:${key}`;
  let formatter = formatters.get(cacheKey);

  if (!(formatter instanceof Intl.DateTimeFormat)) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(cacheKey, formatter);
  }

  return formatter;
}

// Те саме форматування, що й на вебі: "1 250 ₴" без копійок
export const formatCurrency = (value: number): string =>
  getNumberFormat("currency", {
    style: "currency",
    currency: "UAH",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(value);

// Дата "календарна" (YYYY-MM-DD), тому форматуємо в UTC, щоб не зсунути день
export const formatDate = (isoDate: string): string =>
  getDateFormat("date", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T12:00:00Z`));

// "10 січня 2027 року" / "January 10, 2027" — дата платежу, як на сайті
export const formatLongDate = (isoDate: string): string =>
  getDateFormat("long", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(`${isoDate}T12:00:00Z`))
    // Intl скорочує до "2027 р."
    .replace(/ р\.$/, " року");

// "10.01.2027" / "01/10/2027"
export const formatShortDate = (isoDate: string): string =>
  getDateFormat("short", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T12:00:00Z`));

// Поточний місяць YYYY-MM за київським часом, як на сервері
export function getCurrentMonth(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  return `${year}-${month}`;
}

// "2026-12" + -1 → "2026-11"
export function shiftMonth(month: string, delta: number): string {
  const [year, monthIndex] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

// "понеділок, 7 грудня" — підпис дня, як на сторінках вебу
export const formatDayLabel = (isoDate: string): string =>
  getDateFormat("day", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T12:00:00Z`));

// Сьогодні YYYY-MM-DD за київським часом, як на сервері
// "14:32" — час для запису, який ще не дійшов до сервера; київський, як на сервері
export const formatTimeNow = (): string =>
  getDateFormat("time", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Kyiv",
  }).format(new Date());

export function getTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// YYYY-MM-DD → Date опівдні за місцевим часом (так день не "з'їде" через часовий пояс)
export function fromIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);

  return new Date(year, month - 1, day, 12);
}

// Date → YYYY-MM-DD за місцевим часом
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

// ABCDEFGH → ABCD-EFGH, як код запрошення на сайті
export const formatInviteCode = (code: string): string =>
  `${code.slice(0, 4)}-${code.slice(4)}`;

// "2026-11-01" → "листопад 2026"
export const formatMonth = (isoDate: string): string =>
  getDateFormat("month", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T12:00:00Z`));
