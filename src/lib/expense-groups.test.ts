import { describe, expect, it } from "vitest";
import {
  findCategory,
  getCategoryPreview,
  getVisibleGroups,
  toRows,
} from "@/lib/expense-groups";
import type { PickerGroup } from "@/types/api";

const groups: PickerGroup[] = [
  { id: "empty", name: "Порожній", icon: null, categories: [] },
  {
    id: "food",
    name: "Їжа",
    icon: "🍎",
    categories: [
      { id: "market", name: "Ринок" },
      { id: "cafe", name: "Кафе" },
    ],
  },
  {
    id: "car",
    name: "Авто",
    icon: "🚗",
    categories: [{ id: "fuel", name: "Пальне" }],
  },
];

describe("getVisibleGroups", () => {
  it("ховає розділи без категорій", () => {
    expect(getVisibleGroups(groups).map((group) => group.id)).toEqual([
      "food",
      "car",
    ]);
  });
});

describe("findCategory", () => {
  it("знаходить категорію з її розділом і номером для кольору", () => {
    expect(findCategory(groups, "fuel")).toMatchObject({
      group: { id: "car" },
      category: { name: "Пальне" },
      groupIndex: 1,
    });
  });

  it("на видалену категорію повертає null", () => {
    expect(findCategory(groups, "gone")).toBeNull();
  });
});

describe("toRows", () => {
  it("добиває останній ряд порожніми клітинками", () => {
    expect(toRows(["a", "b", "c"], 2)).toEqual([
      ["a", "b"],
      ["c", null],
    ]);
    expect(toRows([], 3)).toEqual([]);
  });
});

describe("getCategoryPreview", () => {
  const many: PickerGroup = {
    id: "shop",
    name: "Покупки",
    icon: null,
    categories: ["А", "Б", "В", "Г", "Д"].map((name) => ({
      id: name,
      name,
    })),
  };

  it("спершу найчастіші, далі як у списку, решта — числом", () => {
    expect(getCategoryPreview(many, { Д: 5, Б: 2, В: 2 })).toEqual({
      names: ["Д", "Б", "В"],
      more: 2,
    });
  });

  it("без витрат показує перші за списком", () => {
    expect(getCategoryPreview(many, {})).toEqual({
      names: ["А", "Б", "В"],
      more: 2,
    });
    expect(getCategoryPreview(groups[1]!, {})).toEqual({
      names: ["Ринок", "Кафе"],
      more: 0,
    });
  });
});
