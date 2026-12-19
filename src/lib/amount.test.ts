import { describe, expect, it } from "vitest";
import { parseAmount } from "@/lib/amount";

describe("parseAmount", () => {
  it("приймає кому й крапку як роздільник копійок", () => {
    expect(parseAmount("125,50")).toBe(125.5);
    expect(parseAmount("125.5")).toBe(125.5);
    expect(parseAmount("1,2")).toBe(1.2);
  });

  it("ігнорує пробіли між розрядами", () => {
    expect(parseAmount("1 250")).toBe(1250);
    expect(parseAmount(" 10 ")).toBe(10);
  });

  it("не приймає нуль, мінус, порожнє й зайві знаки", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("0,00")).toBeNull();
    expect(parseAmount("-5")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("12,345")).toBeNull();
    expect(parseAmount("1,2,3")).toBeNull();
  });
});
