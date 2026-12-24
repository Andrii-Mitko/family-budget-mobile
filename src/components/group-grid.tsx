import { Pressable, StyleSheet, Text, View } from "react-native";
import { GroupIcon } from "@/components/group-icon";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import {
  getCategoryPreview,
  toRows,
  type ColoredGroup,
} from "@/lib/expense-groups";

type GroupGridProps = {
  // Лише розділи з категоріями, з кольорами (withSectionColors)
  groups: ColoredGroup[];
  // Частота категорій для підпису; порожньо — перші за списком
  uses: Record<string, number>;
  // Розділ поточної категорії під час редагування
  selectedId?: string;
  onSelect: (group: ColoredGroup) => void;
};

// Розділи плиткою по два: іконка в обводці кольору розділу (як у статистиці),
// назва й найчастіші категорії дрібним текстом.
// Той самий вигляд у додаванні й редагуванні витрати
export function GroupGrid({
  groups,
  uses,
  selectedId,
  onSelect,
}: GroupGridProps) {
  const { t } = useI18n();

  return (
    <View style={styles.grid}>
      {toRows(groups, 2).map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((group, cellIndex) => {
            if (!group) {
              return <View key={`empty-${cellIndex}`} style={styles.cell} />;
            }

            const preview = getCategoryPreview(group, uses);
            const subtitle =
              preview.names.join(", ") +
              (preview.more > 0
                ? `\u00a0· ${t.expenses.moreCategories(preview.more)}`
                : "");
            const isSelected = group.id === selectedId;

            return (
              <Pressable
                key={group.id}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(group)}
                style={({ pressed }) => [
                  styles.cell,
                  styles.tile,
                  isSelected && { borderColor: group.color },
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    {
                      borderColor: `${group.color}b3`,
                      backgroundColor: `${group.color}1f`,
                    },
                  ]}
                >
                  <GroupIcon icon={group.icon} size={20} color={group.color} />
                </View>
                <Text style={styles.name} numberOfLines={2}>
                  {group.name}
                </Text>
                <Text style={styles.categories} numberOfLines={3}>
                  {subtitle}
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
  tile: {
    minHeight: 132,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  // Найчастіші категорії дрібним сірим текстом
  categories: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
});
