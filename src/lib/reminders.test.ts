import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BudgetRow } from "@/types/api";

type Request = {
  identifier: string;
  content: { title: string; body: string };
  trigger: { date: Date };
};

const { schedule, cancelAll, permission } = vi.hoisted(() => ({
  schedule: vi.fn<(request: Request) => Promise<string>>(async () => ""),
  cancelAll: vi.fn(async () => undefined),
  permission: { granted: true, canAskAgain: true },
}));

vi.mock("react-native", () => ({ Platform: { OS: "android" } }));
vi.mock("expo-secure-store", () => ({ getItem: () => null }));
vi.mock("@/i18n", async () => {
  const { uk } = await import("@/i18n/uk");

  return { getMessages: () => uk, getIntlLocale: () => "uk-UA" };
});
vi.mock("expo-notifications", () => ({
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { DATE: "date" },
  setNotificationHandler: vi.fn(),
  setNotificationChannelAsync: vi.fn(async () => null),
  getPermissionsAsync: async () => permission,
  requestPermissionsAsync: async () => permission,
  cancelAllScheduledNotificationsAsync: cancelAll,
  scheduleNotificationAsync: schedule,
}));

const { clearReminders, syncReminders } = await import("@/lib/reminders");

const row = (fields: Partial<BudgetRow> = {}): BudgetRow => ({
  id: "1",
  title: "Квартплата",
  amount: 2500,
  day: 10,
  remindApp: true,
  remindEmail: false,
  paidMonth: null,
  ...fields,
});

const setNow = (iso: string) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
};

const getScheduled = () => schedule.mock.calls.map(([request]) => request);

beforeEach(() => {
  schedule.mockClear();
  cancelAll.mockClear();
  permission.granted = true;
  permission.canAskAgain = true;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Розклад сповіщень у телефоні", () => {
  it("ставить нагадування на 12:00 трьох найближчих місяців", async () => {
    setNow("2027-01-05T08:00:00");
    await syncReminders({ fixed: [row()], income: [] });

    expect(getScheduled().map((item) => item.identifier)).toEqual([
      "payment-2027-01-10",
      "payment-2027-02-10",
      "payment-2027-03-10",
    ]);

    const [first] = getScheduled();
    expect(first.trigger.date.getHours()).toBe(12);
    expect(first.content.title).toMatch(
      /^Сьогодні оплата: Квартплата, 2.500.₴$/,
    );
  });

  it("одне сповіщення на день із кількома статтями", async () => {
    setNow("2027-01-05T08:00:00");
    await syncReminders({
      fixed: [row()],
      income: [row({ title: "Зарплата", amount: 20000 })],
    });

    const [first] = getScheduled();
    expect(getScheduled()).toHaveLength(3);
    expect(first.content.body.split("\n")).toHaveLength(2);
    expect(first.content.body).toContain("Сьогодні очікується: Зарплата");
  });

  it("сьогоднішнє після 12:00 уже не ставить", async () => {
    setNow("2027-01-10T12:30:00");
    await syncReminders({ fixed: [row()], income: [] });

    expect(getScheduled().map((item) => item.identifier)).toEqual([
      "payment-2027-02-10",
      "payment-2027-03-10",
    ]);
  });

  it("щоразу замінює старий розклад, без дозволу нічого не ставить", async () => {
    setNow("2027-01-05T08:00:00");
    permission.granted = false;
    permission.canAskAgain = false;
    await syncReminders({ fixed: [row()], income: [] });

    expect(cancelAll).toHaveBeenCalledTimes(1);
    expect(schedule).not.toHaveBeenCalled();
  });

  it("після виходу стирає все", async () => {
    await clearReminders();

    expect(cancelAll).toHaveBeenCalledTimes(1);
  });
});
