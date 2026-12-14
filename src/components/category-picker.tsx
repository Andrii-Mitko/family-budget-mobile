import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { getStatColor } from "@/lib/statistics";
import type { PickerGroup } from "@/types/api";

type CategoryPickerProps = {
  groups: PickerGroup[];
  selectedId: string | null;
  onSelect: (categoryId: string) => void;
};

// Категорії стоять рівною сіткою по три в ряд
const COLUMNS = 3;

type Category = PickerGroup["categories"][number];

// [[a, b, c], [d, e, null]] — останній ряд добиваємо порожніми клітинками,
// щоб усі кнопки мали однакову ширину
function toRows(categories: Category[]): (Category | null)[][] {
  const rows: (Category | null)[][] = [];

  for (let index = 0; index < categories.length; index += COLUMNS) {
    const row: (Category | null)[] = categories.slice(index, index + COLUMNS);

    while (row.length < COLUMNS) {
      row.push(null);
    }

    rows.push(row);
  }

  return rows;
}

// Розділ — картка з кольоровою назвою, категорії — сітка кнопок усередині
export function CategoryPicker({
  groups,
  selectedId,
  onSelect,
}: CategoryPickerProps) {
  const { t } = useI18n();

  const visibleGroups = groups.filter((group) => group.categories.length > 0);

  if (visibleGroups.length === 0) {
    return <Text style={styles.empty}>{t.expenses.noCategories}</Text>;
  }

  return (
    <View style={styles.list}>
      {visibleGroups.map((group, groupIndex) => {
        // Той самий порядок кольорів, що в статистиці
        const color = getStatColor(groupIndex);

        return (
          <View key={group.id} style={styles.group}>
            <View style={styles.header}>
              <View style={[styles.icon, { backgroundColor: `${color}26` }]}>
                <Text style={styles.iconText}>{group.icon ?? "📁"}</Text>
              </View>
              <Text style={[styles.groupTitle, { color }]} numberOfLines={1}>
                {group.name}
              </Text>
            </View>

            {toRows(group.categories).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.row}>
                {row.map((category, cellIndex) => {
                  if (!category) {
                    return (
                      <View key={`empty-${cellIndex}`} style={styles.cell} />
                    );
                  }

                  const isSelected = category.id === selectedId;

                  return (
                    <Pressable
                      key={category.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => onSelect(category.id)}
                      style={({ pressed }) => [
                        styles.cell,
                        styles.chip,
                        isSelected && {
                          borderColor: color,
                          backgroundColor: `${color}33`,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextSelected,
                        ]}
                        numberOfLines={2}
                      >
                        {category.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  group: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 17,
  },
  groupTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  cell: {
    flex: 1,
  },
  chip: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  pressed: {
    opacity: 0.7,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  chipTextSelected: {
    color: colors.text,
    fontWeight: "700",
  },
  empty: {
    color: colors.textSecondary,
    fontSize: 15,
  },
});
