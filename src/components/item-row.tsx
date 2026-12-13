import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";

type ItemRowProps = {
  title: string;
  amount: number;
  onPress: () => void;
};

// Рядок постійної статті: назва, сума, тап відкриває редагування
export function ItemRow({ title, amount, onPress }: ItemRowProps) {
  const { t } = useI18n();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.common.opensEditor}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatCurrency(amount)}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  amount: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
  },
});
