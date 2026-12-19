import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDate, getCurrentMonth, shiftMonth } from "@/lib/format";

vi.mock("@/i18n", () => ({ getIntlLocale: () => "uk-UA" }));

afterEach(() => {
  vi.useRealTimers();
});

describe("getCurrentMonth", () => {
  it("рахує місяць за київським часом, як сервер", () => {
    vi.useFakeTimers();

    // 30 листопада 22:30 UTC — у Києві вже 1 грудня
    vi.setSystemTime(new Date("2026-11-30T22:30:00Z"));
    expect(getCurrentMonth()).toBe("2026-12");

    vi.setSystemTime(new Date("2026-12-31T21:59:00Z"));
    expect(getCurrentMonth()).toBe("2026-12");
  });
});

describe("shiftMonth", () => {
  it("переходить через межу року", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("formatDate", () => {
  it("не зсуває календарну дату", () => {
    expect(formatDate("2026-12-07")).toBe("7 грудня");
    expect(formatDate("2027-01-01")).toBe("1 січня");
  });
});
