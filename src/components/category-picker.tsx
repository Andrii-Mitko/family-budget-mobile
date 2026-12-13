import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import type { PickerGroup } from "@/types/api";

type CategoryPickerProps = {
  groups: PickerGroup[];
  selectedId: string | null;
  onSelect: (categoryId: string) => void;
};

// Розділи з категоріями-"чіпами", як на сторінці /expenses вебу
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
      {visibleGroups.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text style={styles.groupTitle}>
            {group.icon ? `${group.icon} ` : ""}
            {group.name}
          </Text>
          <View style={styles.chips}>
            {group.categories.map((category) => {
              const isSelected = category.id === selectedId;

              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelect(category.id)}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextSelected,
                    ]}
                  >
                    {category.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 16,
  },
  group: {
    gap: 8,
  },
  groupTitle: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceSecondary,
  },
  chipText: {
    color: colors.text,
    fontSize: 15,
  },
  chipTextSelected: {
    color: colors.accent,
    fontWeight: "600",
  },
  empty: {
    color: colors.textSecondary,
    fontSize: 15,
  },
});
