import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";
import type { IncomeEntryRow } from "@/types/api";

type IncomeRowProps = {
  entry: IncomeEntryRow;
  onDelete?: () => void;
  // Тап по запису відкриває редагування
  onPress?: () => void;
};

export function IncomeRow({ entry, onDelete, onPress }: IncomeRowProps) {
  const { t } = useI18n();

  // Перенос створює система, тому замість назви й автора — пояснення
  const title = entry.carryover
    ? t.income.carryover[entry.carryover]
    : entry.title;
  const author = entry.carryover
    ? t.income.automatic
    : entry.pending
      ? t.common.saving
      : entry.authorName;

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityHint={onPress ? t.common.opensEditor : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        entry.pending && styles.pending,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.info}>
        <Text style={[styles.title, entry.carryover && styles.carryover]}>
          {title}
        </Text>
        <Text style={styles.meta}>
          {author}
          {entry.comment ? ` · ${entry.comment}` : ""}
        </Text>
      </View>
      <Text
        style={[styles.amount, entry.carryover === "deficit" && styles.deficit]}
      >
        {formatCurrency(entry.amount)}
      </Text>
      {onDelete && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.income.deleteLabel(title)}
          onPress={onDelete}
          hitSlop={12}
          style={styles.delete}
        >
          <Text style={styles.deleteText}>✕</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  // Сервер ще не підтвердив запис
  pending: {
    opacity: 0.5,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 16,
  },
  carryover: {
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  amount: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  deficit: {
    color: colors.danger,
  },
  delete: {
    paddingHorizontal: 4,
  },
  deleteText: {
    color: colors.textMuted,
    fontSize: 16,
  },
});
