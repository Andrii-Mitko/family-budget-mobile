import type { PickerGroup } from "@/types/api";

type Category = PickerGroup["categories"][number];

export type FoundCategory = {
  group: PickerGroup;
  category: Category;
  // Порядковий номер серед видимих розділів: від нього залежить колір
  groupIndex: number;
};

// Розділи без категорій не показуємо: витрату туди не запишеш
export function getVisibleGroups(groups: PickerGroup[]): PickerGroup[] {
  return groups.filter((group) => group.categories.length > 0);
}

export function findCategory(
  groups: PickerGroup[],
  categoryId: string,
): FoundCategory | null {
  const visible = getVisibleGroups(groups);

  for (const [groupIndex, group] of visible.entries()) {
    const category = group.categories.find((item) => item.id === categoryId);

    if (category) {
      return { group, category, groupIndex };
    }
  }

  return null;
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
