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
