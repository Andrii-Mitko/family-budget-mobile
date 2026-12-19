import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildStatisticsPath,
  EMPTY_EXPENSE_FILTER,
  formatMonthsLabel,
  getChangePercent,
  getGroupState,
  getMonthsPeriod,
  isExpenseFilterEmpty,
  removeExpenseTag,
  toggleCategory,
  toggleFixedAll,
  toggleFixedItem,
  toggleGroup,
} from "@/lib/statistics";
import type { StatisticsGroupOption } from "@/types/api";

// Справжній модуль мов тягне SecureStore, тут вистачає українських текстів
vi.mock("@/i18n", async () => {
  const { uk } = await import("@/i18n/uk");

  return { getMessages: () => uk, getIntlLocale: () => "uk-UA" };
});

afterEach(() => {
  vi.useRealTimers();
});

const food: StatisticsGroupOption = {
  id: "food",
  name: "Їжа",
  icon: "🍎",
  isHidden: false,
  categories: [
    { id: "market", name: "Ринок", isHidden: false },
    { id: "cafe", name: "Кафе", isHidden: false },
  ],
};

const fixedOptions = [
  { id: "rent", title: "Оренда" },
  { id: "net", title: "Інтернет" },
];

describe("getMonthsPeriod", () => {
  it("рахує N місяців, що закінчуються вибраним", () => {
    expect(getMonthsPeriod("2026-12", 3)).toEqual({
      from: "2026-10-01",
      to: "2026-12-31",
    });
  });

  it("знає кінець лютого й переходить через рік", () => {
    expect(getMonthsPeriod("2026-02", 1)).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
    expect(getMonthsPeriod("2027-01", 3).from).toBe("2026-11-01");
  });
});

describe("formatMonthsLabel", () => {
  it("підписує місяць, квартал і період через рік", () => {
    expect(formatMonthsLabel("2026-12", 1)).toBe("Грудень 2026");
    expect(formatMonthsLabel("2026-12", 3)).toBe("Жовтень – грудень 2026");
    expect(formatMonthsLabel("2026-10", 12)).toBe(
      "Листопад 2025 – жовтень 2026",
    );
  });
});

describe("фільтр витрат", () => {
  it("розділ цілком вмикається й вимикається", () => {
    const selected = toggleGroup(EMPTY_EXPENSE_FILTER, food);

    expect(selected.groupIds).toEqual(["food"]);
    expect(getGroupState(selected, food)).toBe("all");
    expect(toggleGroup(selected, food).groupIds).toEqual([]);
  });

  it("одна категорія з цілого розділу лишає решту категорій", () => {
    const whole = toggleGroup(EMPTY_EXPENSE_FILTER, food);
    const withoutCafe = toggleCategory(whole, food, "cafe");

    expect(withoutCafe.groupIds).toEqual([]);
    expect(withoutCafe.categoryIds).toEqual(["market"]);
    expect(getGroupState(withoutCafe, food)).toBe("some");
  });

  it("усі категорії вручну — це теж увесь розділ", () => {
    const filter = toggleCategory(
      toggleCategory(EMPTY_EXPENSE_FILTER, food, "market"),
      food,
      "cafe",
    );

    expect(getGroupState(filter, food)).toBe("all");
    expect(toggleGroup(filter, food)).toMatchObject({
      groupIds: [],
      categoryIds: [],
    });
  });

  it("одна постійна витрата з усіх лишає решту", () => {
    const all = toggleFixedAll(EMPTY_EXPENSE_FILTER, fixedOptions);
    const withoutNet = toggleFixedItem(all, fixedOptions, "net");

    expect(all.includeFixed).toBe(true);
    expect(withoutNet).toMatchObject({
      includeFixed: false,
      fixedIds: ["rent"],
    });
  });

  it("прибрані плашки повертають порожній фільтр", () => {
    let filter = toggleGroup(EMPTY_EXPENSE_FILTER, food);
    filter = toggleFixedAll(filter, fixedOptions);

    expect(isExpenseFilterEmpty(filter)).toBe(false);

    filter = removeExpenseTag(filter, "group:food");
    filter = removeExpenseTag(filter, "fixedAll");

    expect(isExpenseFilterEmpty(filter)).toBe(true);
  });
});

describe("buildStatisticsPath", () => {
  it("будує ту саму адресу, що й сайт", () => {
    const filter = {
      ...EMPTY_EXPENSE_FILTER,
      groupIds: ["food"],
      includeFixed: true,
    };

    expect(
      buildStatisticsPath({ from: "2026-12-01", to: "2026-12-31" }, filter, [
        "salary",
      ]),
    ).toBe(
      "/statistics?from=2026-12-01&to=2026-12-31&ifrom=2026-12-01&ito=2026-12-31&group=food&income=salary&fixedAll=1",
    );
  });
});

describe("getChangePercent", () => {
  it("рахує так само, як сайт", () => {
    expect(getChangePercent(112, 100)).toBe(12);
    expect(getChangePercent(80, 100)).toBe(-20);
    expect(getChangePercent(500, 0)).toBeNull();
  });
});
