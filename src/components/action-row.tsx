import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";

type ActionRowProps = {
  title: string;
  description: string;
  icon: ComponentProps<typeof TabIcon>["name"];
  // Колір іконки; фон під нею той самий, але прозорий. Формат #RRGGBB
  tint?: string;
  // Число в кружечку, наприклад нові заявки
  badge?: number;
  // Дія виконується на місці, без переходу на екран
  loading?: boolean;
  onPress: () => void;
};

// Рядок списку дій: іконка, назва, підказка, стрілка. Головна й Меню
export function ActionRow({
  title,
  description,
  icon,
  tint = colors.accent,
  badge,
  loading = false,
  onPress,
}: ActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: `${tint}26` }]}>
        <TabIcon name={icon} color={tint} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {badge !== undefined && badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
      {loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <Text style={styles.chevron}>›</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: colors.onAccent,
    fontSize: 12,
    fontWeight: "700",
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
  },
});
