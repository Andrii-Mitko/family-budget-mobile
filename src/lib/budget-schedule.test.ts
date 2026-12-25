import { describe, expect, it } from "vitest";
import {
  getItemDate,
  getLastDay,
  getReminderDays,
  isPaid,
} from "@/lib/budget-schedule";
import type { BudgetRow } from "@/types/api";

const row = (fields: Partial<BudgetRow>): BudgetRow => ({
  id: "1",
  title: "Квартплата",
  amount: 2500,
  day: 10,
  remindApp: true,
  remindEmail: false,
  paidMonth: null,
  ...fields,
});

describe("Дата постійної статті", () => {
  it("31 число в коротшому місяці стає останнім днем", () => {
    expect(getLastDay("2028-02")).toBe(29);
    expect(getItemDate(31, "2027-02")).toBe("2027-02-28");
    expect(getItemDate(5, "2027-01")).toBe("2027-01-05");
  });

  it("позначка «Сплачено» діє лише свій місяць", () => {
    expect(isPaid({ paidMonth: "2026-12" }, "2026-12")).toBe(true);
    expect(isPaid({ paidMonth: "2026-12" }, "2027-01")).toBe(false);
  });
});

describe("Нагадування в застосунку", () => {
  it("збирає статті одного дня в одне нагадування", () => {
    const days = getReminderDays(
      {
        fixed: [row({}), row({ title: "Кредит", day: 5 })],
        income: [row({ title: "Зарплата", amount: 20000 })],
      },
      ["2027-01"],
    );

    expect(days).toEqual([
      {
        date: "2027-01-05",
        items: [{ type: "fixed", title: "Кредит", amount: 2500 }],
      },
      {
        date: "2027-01-10",
        items: [
          { type: "fixed", title: "Квартплата", amount: 2500 },
          { type: "income", title: "Зарплата", amount: 20000 },
        ],
      },
    ]);
  });

  it("сплачене цього місяця нагадає вже наступного", () => {
    const days = getReminderDays(
      { fixed: [row({ paidMonth: "2027-01" })], income: [] },
      ["2027-01", "2027-02"],
    );

    expect(days.map((day) => day.date)).toEqual(["2027-02-10"]);
  });

  it("без дати чи з вимкненим нагадуванням мовчить", () => {
    const data = {
      fixed: [row({ day: null }), row({ remindApp: false, remindEmail: true })],
      income: [],
    };

    expect(getReminderDays(data, ["2027-01"])).toEqual([]);
  });
});
