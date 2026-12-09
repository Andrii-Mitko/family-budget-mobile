const LOCALE = "uk-UA";

// Те саме форматування, що й на вебі: "1 250 ₴" без копійок
const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "UAH",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

// Дата "календарна" (YYYY-MM-DD), тому форматуємо в UTC, щоб не зсунути день
const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const formatCurrency = (value: number): string =>
  currencyFormatter.format(value);

export const formatDate = (isoDate: string): string =>
  dateFormatter.format(new Date(`${isoDate}T12:00:00Z`));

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
const dayFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export const formatDayLabel = (isoDate: string): string =>
  dayFormatter.format(new Date(`${isoDate}T12:00:00Z`));
