import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { toRows } from "@/lib/expense-groups";
import type { PickerGroup } from "@/types/api";

type Category = PickerGroup["categories"][number];

type CategoryGridProps = {
  categories: Category[];
  // Поточна категорія під час редагування
  selectedId?: string;
  onSelect: (category: Category) => void;
};

// Категорії рівною сіткою по три; той самий вигляд у додаванні й редагуванні
export function CategoryGrid({
  categories,
  selectedId,
  onSelect,
}: CategoryGridProps) {
  return (
    <View style={styles.grid}>
      {toRows(categories, 3).map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((category, cellIndex) => {
            if (!category) {
              return <View key={`empty-${cellIndex}`} style={styles.cell} />;
            }

            const isSelected = category.id === selectedId;

            return (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(category)}
                style={({ pressed }) => [
                  styles.cell,
                  styles.chip,
                  isSelected && styles.selected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.text} numberOfLines={2}>
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  chip: {
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: `${colors.accent}2e`,
  },
  pressed: {
    borderColor: `${colors.accent}73`,
    backgroundColor: colors.surfaceSecondary,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
