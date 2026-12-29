import { Pressable, StyleSheet, Text, View } from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors } from "@/constants/theme";
import { useConfirmDeleteIncome } from "@/hooks/use-confirm-delete-income";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";
import type { IncomeEntryRow } from "@/types/api";

type CarryoverRowProps = {
  entry: IncomeEntryRow;
  // Значок там, де в інших рядків списку кругла позначка
  hasIcon?: boolean;
};

// «Залишок з листопада» серед постійних доходів: суму рахує сервер,
// тому рядок не відкриває форму, його можна лише видалити
export function CarryoverRow({ entry, hasIcon = false }: CarryoverRowProps) {
  const { t } = useI18n();
  const confirmDelete = useConfirmDeleteIncome();

  return (
    <View style={styles.row}>
      {hasIcon && (
        <View style={styles.icon}>
          <TabIcon
            name={{ ios: "arrow.triangle.2.circlepath", android: "sync" }}
            color={colors.textMuted}
            size={20}
          />
        </View>
      )}

      <View style={styles.text}>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.note}>{t.income.automatic}</Text>
      </View>

      <Text
        style={[styles.amount, entry.carryover === "deficit" && styles.deficit]}
      >
        {formatCurrency(entry.amount)}
      </Text>

      {entry.canDelete && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.income.deleteLabel(entry.title)}
          onPress={() => confirmDelete(entry)}
          hitSlop={14}
        >
          <Text style={styles.delete}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

// Ті самі розміри, що й в ItemRow, щоб назви й суми стояли рівно
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 52,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  icon: {
    width: 26,
    alignItems: "center",
    marginRight: 4,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 16,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14,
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
    color: colors.textMuted,
    fontSize: 16,
  },
});
