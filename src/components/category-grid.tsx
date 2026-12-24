import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { toRows } from "@/lib/expense-groups";
import type { PickerGroup } from "@/types/api";

type Category = PickerGroup["categories"][number];

type CategoryGridProps = {
  categories: Category[];
  // Колір розділу для рамок, як у статистиці
  color: string;
  // Поточна категорія під час редагування
  selectedId?: string;
  onSelect: (category: Category) => void;
};

// Категорії рівною сіткою по три; той самий вигляд у додаванні й редагуванні
export function CategoryGrid({
  categories,
  color,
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
                  { borderColor: `${color}80` },
                  isSelected && {
                    borderColor: color,
                    backgroundColor: `${color}33`,
                  },
                  pressed && { backgroundColor: `${color}33` },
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
    backgroundColor: colors.surface,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
