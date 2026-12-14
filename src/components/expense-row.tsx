import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";
import type { ExpenseListItem } from "@/types/api";

type ExpenseRowProps = {
  expense: ExpenseListItem;
  onDelete?: () => void;
  // Тап по запису відкриває редагування
  onPress?: () => void;
};

export function ExpenseRow({ expense, onDelete, onPress }: ExpenseRowProps) {
  const { t } = useI18n();

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityHint={onPress ? t.common.opensEditor : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        expense.pending && styles.pending,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.info}>
        <Text style={styles.category}>{expense.categoryName}</Text>
        <Text style={styles.meta}>
          {expense.time} ·{" "}
          {expense.pending ? t.common.saving : expense.authorName}
          {expense.comment ? ` · ${expense.comment}` : ""}
        </Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
      {onDelete && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.expenses.deleteLabel(expense.categoryName)}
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
  category: {
    color: colors.text,
    fontSize: 16,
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
  delete: {
    paddingHorizontal: 4,
  },
  deleteText: {
    color: colors.textMuted,
    fontSize: 16,
  },
});
