import type { BudgetItemType, BudgetRow, SettingsData } from "@/types/api";

// Дата постійної статті: зберігається лише число, місяць і рік завжди поточні.
// Та сама логіка, що на сайті (lib/budget-schedule.ts)

const pad = (value: number): string => String(value).padStart(2, "0");

// Останній день місяця YYYY-MM
export function getLastDay(monthKey: string): number {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

// YYYY-MM-DD дати статті в місяці; 31 число в коротшому — його останній день
export const getItemDate = (day: number, monthKey: string): string =>
  `${monthKey}-${pad(Math.min(day, getLastDay(monthKey)))}`;

// Позначка «Сплачено» діє лише свій місяць
export const isPaid = (
  { paidMonth }: Pick<BudgetRow, "paidMonth">,
  monthKey: string,
): boolean => paidMonth === monthKey;

export type ReminderItem = {
  type: BudgetItemType;
  title: string;
  amount: number;
};

// Одне сповіщення: день і всі статті, що на нього припадають
export type ReminderDay = { date: string; items: ReminderItem[] };

// Що нагадати в найближчі місяці. months — ключі YYYY-MM, перший — поточний.
// Минулі дні лишаються: їх відсіює той, хто планує, бо знає точний час
export function getReminderDays(
  { income, fixed }: Pick<SettingsData, "income" | "fixed">,
  months: string[],
): ReminderDay[] {
  const days = new Map<string, ReminderItem[]>();
  const rows = [
    ...fixed.map((row) => ({ row, type: "fixed" as const })),
    ...income.map((row) => ({ row, type: "income" as const })),
  ];

  for (const month of months) {
    for (const { row, type } of rows) {
      if (!row.day || !row.remindApp || isPaid(row, month)) {
        continue;
      }

      const date = getItemDate(row.day, month);
      const items = days.get(date) ?? [];

      items.push({ type, title: row.title, amount: row.amount });
      days.set(date, items);
    }
  }

  return [...days]
    .map(([date, items]) => ({ date, items }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
