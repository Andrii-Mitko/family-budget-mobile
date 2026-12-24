import { getSectionColors, OTHER_COLOR } from "@/lib/group-colors";
import type { PickerGroup } from "@/types/api";

type Category = PickerGroup["categories"][number];

export type ColoredGroup = PickerGroup & { color: string };

// Колір кожного розділу: з сервера, а якщо сервер старий — так само за абеткою
// серед отриманих розділів (сервер надсилає лише видимі)
export function withSectionColors(groups: PickerGroup[]): ColoredGroup[] {
  const fallback = getSectionColors(groups);

  return groups.map((group) => ({
    ...group,
    color: group.color ?? fallback[group.id] ?? OTHER_COLOR,
  }));
}

export type FoundCategory<T extends PickerGroup = PickerGroup> = {
  group: T;
  category: Category;
  // Порядковий номер серед видимих розділів: від нього залежить колір
  groupIndex: number;
};

// Розділи без категорій не показуємо: витрату туди не запишеш
export function getVisibleGroups<T extends PickerGroup>(groups: T[]): T[] {
  return groups.filter((group) => group.categories.length > 0);
}

export function findCategory<T extends PickerGroup>(
  groups: T[],
  categoryId: string,
): FoundCategory<T> | null {
  const visible = getVisibleGroups(groups);

  for (const [groupIndex, group] of visible.entries()) {
    const category = group.categories.find((item) => item.id === categoryId);

    if (category) {
      return { group, category, groupIndex };
    }
  }

  return null;
}

export type CategoryPreview = {
  // Найчастіші категорії розділу, не більше limit
  names: string[];
  // Скільки ще категорій не влізло
  more: number;
};

// Підпис під плиткою розділу: найчастіші категорії, а за рівної частоти — як у списку.
// Те саме, що getCategoryPreview на сайті (lib/expense-steps.ts)
export function getCategoryPreview(
  group: PickerGroup,
  uses: Record<string, number>,
  limit = 3,
): CategoryPreview {
  const ranked = group.categories
    .map((category, index) => ({
      name: category.name,
      index,
      count: uses[category.id] ?? 0,
    }))
    .sort((a, b) => b.count - a.count || a.index - b.index);

  return {
    names: ranked.slice(0, limit).map((item) => item.name),
    more: Math.max(group.categories.length - limit, 0),
  };
}

// [a, b, c, d, e] по 2 → [[a, b], [c, d], [e, null]]: останній ряд добиваємо
// порожніми клітинками, щоб усі кнопки мали однакову ширину
export function toRows<T>(items: T[], columns: number): (T | null)[][] {
  const rows: (T | null)[][] = [];

  for (let index = 0; index < items.length; index += columns) {
    const row: (T | null)[] = items.slice(index, index + columns);

    while (row.length < columns) {
      row.push(null);
    }

    rows.push(row);
  }

  return rows;
}
