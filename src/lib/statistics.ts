import { getMessages } from "@/i18n";
import { getCurrentMonth, shiftMonth } from "@/lib/format";
import type { StatisticsGroupOption, StatisticsItemOption } from "@/types/api";

/* ---------- Період ---------- */

export type StatisticsPeriod = {
  // YYYY-MM-DD
  from: string;
  to: string;
};

export type PeriodLength = {
  id: "month" | "quarter" | "halfYear" | "year";
  // Скільки календарних місяців, включно з останнім
  months: number;
};

export const PERIOD_LENGTHS: PeriodLength[] = [
  { id: "month", months: 1 },
  { id: "quarter", months: 3 },
  { id: "halfYear", months: 6 },
  { id: "year", months: 12 },
];

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

const splitMonth = (month: string): [number, number] => {
  const [year, monthIndex] = month.split("-").map(Number);
  return [year, monthIndex];
};

// "2026-02" → "2026-02-28"
function lastDayOfMonth(month: string): string {
  const [year, monthIndex] = splitMonth(month);
  const day = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();

  return `${month}-${String(day).padStart(2, "0")}`;
}

// N місяців, що закінчуються місяцем endMonth (YYYY-MM)
export function getMonthsPeriod(
  endMonth: string,
  months: number,
): StatisticsPeriod {
  return {
    from: `${shiftMonth(endMonth, -(months - 1))}-01`,
    to: lastDayOfMonth(endMonth),
  };
}

export const isCurrentOrFuture = (month: string): boolean =>
  month >= getCurrentMonth();

// "Грудень 2026", "Жовтень – грудень 2026", "Листопад 2025 – жовтень 2026"
export function formatMonthsLabel(endMonth: string, months: number): string {
  const { months: names } = getMessages().statistics;
  const [endYear, endIndex] = splitMonth(endMonth);
  const end = `${names[endIndex - 1]} ${endYear}`;

  if (months === 1) {
    return capitalize(end);
  }

  const [startYear, startIndex] = splitMonth(
    shiftMonth(endMonth, -(months - 1)),
  );
  const start =
    startYear === endYear
      ? names[startIndex - 1]
      : `${names[startIndex - 1]} ${startYear}`;

  return capitalize(`${start} – ${end}`);
}

// Підпис рядка місяця: "Груд." або "Груд. 2025", якщо період охоплює кілька років
export function formatMonthShort(month: string, withYear: boolean): string {
  const [year, monthIndex] = splitMonth(month);
  const name = capitalize(getMessages().statistics.monthsShort[monthIndex - 1]);

  return withYear ? `${name} ${year}` : name;
}

/* ---------- Фільтри ---------- */

export type ExpenseFilter = {
  // Розділ цілком
  groupIds: string[];
  // Окремі категорії
  categoryIds: string[];
  // Увесь розділ «Постійні витрати»
  includeFixed: boolean;
  // Окремі постійні витрати
  fixedIds: string[];
};

export const EMPTY_EXPENSE_FILTER: ExpenseFilter = {
  groupIds: [],
  categoryIds: [],
  includeFixed: false,
  fixedIds: [],
};

export type CheckState = "all" | "some" | "none";

// Додає id до вибраних або прибирає його
export const toggleId = (ids: string[], id: string): string[] =>
  ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];

export function getGroupState(
  filter: ExpenseFilter,
  group: StatisticsGroupOption,
): CheckState {
  if (filter.groupIds.includes(group.id)) {
    return "all";
  }

  const selected = group.categories.filter((category) =>
    filter.categoryIds.includes(category.id),
  ).length;

  if (selected === 0) {
    return "none";
  }

  return selected === group.categories.length ? "all" : "some";
}

// Увесь розділ: вибрати або зняти всі його категорії разом
export function toggleGroup(
  filter: ExpenseFilter,
  group: StatisticsGroupOption,
): ExpenseFilter {
  const isAll = getGroupState(filter, group) === "all";
  const ownIds = group.categories.map((category) => category.id);
  const groupIds = filter.groupIds.filter((id) => id !== group.id);
  const categoryIds = filter.categoryIds.filter((id) => !ownIds.includes(id));

  return {
    ...filter,
    groupIds: isAll ? groupIds : [...groupIds, group.id],
    categoryIds,
  };
}

// Одна категорія; якщо був обраний увесь розділ, він розкладається на категорії
export function toggleCategory(
  filter: ExpenseFilter,
  group: StatisticsGroupOption,
  categoryId: string,
): ExpenseFilter {
  const wasWholeGroup = filter.groupIds.includes(group.id);
  const categoryIds = wasWholeGroup
    ? [
        ...filter.categoryIds,
        ...group.categories.map((category) => category.id),
      ]
    : filter.categoryIds;

  return {
    ...filter,
    groupIds: filter.groupIds.filter((id) => id !== group.id),
    categoryIds: toggleId([...new Set(categoryIds)], categoryId),
  };
}

export function getFixedState(
  filter: ExpenseFilter,
  options: StatisticsItemOption[],
): CheckState {
  if (filter.includeFixed) {
    return "all";
  }

  if (filter.fixedIds.length === 0) {
    return "none";
  }

  return filter.fixedIds.length === options.length ? "all" : "some";
}

export function toggleFixedAll(
  filter: ExpenseFilter,
  options: StatisticsItemOption[],
): ExpenseFilter {
  const isAll = getFixedState(filter, options) === "all";

  return { ...filter, includeFixed: !isAll, fixedIds: [] };
}

export function toggleFixedItem(
  filter: ExpenseFilter,
  options: StatisticsItemOption[],
  id: string,
): ExpenseFilter {
  const fixedIds = filter.includeFixed
    ? options.map((option) => option.id)
    : filter.fixedIds;

  return { ...filter, includeFixed: false, fixedIds: toggleId(fixedIds, id) };
}

export const isExpenseFilterEmpty = (filter: ExpenseFilter): boolean =>
  filter.groupIds.length === 0 &&
  filter.categoryIds.length === 0 &&
  !filter.includeFixed &&
  filter.fixedIds.length === 0;

export type FilterTag = {
  key: string;
  label: string;
};

// Що обрано, людською мовою: для плашок під періодом
export function describeExpenseFilter(
  filter: ExpenseFilter,
  groups: StatisticsGroupOption[],
  fixedOptions: StatisticsItemOption[],
): FilterTag[] {
  const tags: FilterTag[] = [];

  for (const group of groups) {
    const prefix = group.icon ? `${group.icon} ` : "";

    if (filter.groupIds.includes(group.id)) {
      tags.push({ key: `group:${group.id}`, label: `${prefix}${group.name}` });
      continue;
    }

    for (const category of group.categories) {
      if (filter.categoryIds.includes(category.id)) {
        tags.push({
          key: `category:${category.id}`,
          label: `${prefix}${category.name}`,
        });
      }
    }
  }

  if (filter.includeFixed) {
    tags.push({ key: "fixedAll", label: getMessages().filters.fixedExpenses });
  }

  for (const option of fixedOptions) {
    if (filter.fixedIds.includes(option.id)) {
      tags.push({ key: `fixed:${option.id}`, label: `🔁 ${option.title}` });
    }
  }

  return tags;
}

// Прибирає одну плашку з фільтра
export function removeExpenseTag(
  filter: ExpenseFilter,
  key: string,
): ExpenseFilter {
  const [kind, id] = key.split(":");

  switch (kind) {
    case "group":
      return {
        ...filter,
        groupIds: filter.groupIds.filter((value) => value !== id),
      };
    case "category":
      return {
        ...filter,
        categoryIds: filter.categoryIds.filter((value) => value !== id),
      };
    case "fixed":
      return {
        ...filter,
        fixedIds: filter.fixedIds.filter((value) => value !== id),
      };
    default:
      return { ...filter, includeFixed: false };
  }
}

/* ---------- Запит ---------- */

// Ті самі параметри, що в адресі сторінки /statistics на сайті.
// Період спільний для витрат і доходів
export function buildStatisticsPath(
  period: StatisticsPeriod,
  expenseFilter: ExpenseFilter,
  incomeIds: string[],
): string {
  const pairs: [string, string][] = [
    ["from", period.from],
    ["to", period.to],
    ["ifrom", period.from],
    ["ito", period.to],
  ];

  expenseFilter.groupIds.forEach((id) => pairs.push(["group", id]));
  expenseFilter.categoryIds.forEach((id) => pairs.push(["category", id]));
  expenseFilter.fixedIds.forEach((id) => pairs.push(["fixed", id]));
  incomeIds.forEach((id) => pairs.push(["income", id]));

  if (expenseFilter.includeFixed) {
    pairs.push(["fixedAll", "1"]);
  }

  const query = pairs
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return `/statistics?${query}`;
}

/* ---------- Кольори ---------- */

// Палітра з tokens.css сайту; решта розділів — сірим
export const STAT_COLORS = [
  "#9a7bff",
  "#22d3ee",
  "#f472b6",
  "#fb923c",
  "#fbbf24",
  "#2ee6a8",
  "#ff6b8b",
  "#60a5fa",
];

export const OTHER_COLOR = "#747ea6";

export const getStatColor = (index: number): string =>
  STAT_COLORS[index] ?? OTHER_COLOR;

/* ---------- Вибір періоду ---------- */

export type PeriodState =
  | { kind: "months"; months: number; endMonth: string }
  | { kind: "custom"; from: string; to: string };

export const getDefaultPeriodState = (): PeriodState => ({
  kind: "months",
  months: 1,
  endMonth: getCurrentMonth(),
});

export const getPeriod = (state: PeriodState): StatisticsPeriod =>
  state.kind === "months"
    ? getMonthsPeriod(state.endMonth, state.months)
    : { from: state.from, to: state.to };

// Зміна у відсотках, округлена до цілого, як на сайті;
// null — раніше було 0, відсоток не має сенсу
export const getChangePercent = (
  current: number,
  previous: number,
): number | null =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
