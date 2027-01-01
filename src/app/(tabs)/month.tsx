import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ExpenseRow } from "@/components/expense-row";
import { TabIcon } from "@/components/tab-icon";
import { Toast } from "@/components/toast";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useConfirmDeleteExpense } from "@/hooks/use-confirm-delete-expense";
import { useMonthExpenses } from "@/hooks/use-expenses";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { useToday } from "@/hooks/use-today";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency, shiftMonth } from "@/lib/format";
import { useI18n } from "@/i18n";

export default function MonthScreen() {
  const { t } = useI18n();

  const currentMonth = useToday().slice(0, 7);
  // null — поточний місяць: першого числа екран сам перейде на новий
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const month = pickedMonth ?? currentMonth;
  const { data, error, isPending, isFetching, isRefetching, refetch } =
    useMonthExpenses(month);
  const pullRefresh = usePullRefresh(refetch);
  const confirmDelete = useConfirmDeleteExpense();
  const { openExpense } = useOpenEditor();

  const isCurrent = month >= currentMonth;

  const openMonth = (next: string) =>
    setPickedMonth(next === currentMonth ? null : next);

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl {...pullRefresh} tintColor={colors.accent} />
        }
      >
        <View style={styles.switcher}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.month.previous}
            onPress={() => openMonth(shiftMonth(month, -1))}
            hitSlop={12}
            style={styles.arrow}
          >
            <TabIcon
              name={{ ios: "chevron.left", android: "chevron_left" }}
              color={colors.text}
            />
          </Pressable>

          <View style={styles.monthInfo}>
            <Text style={styles.monthLabel}>{data?.monthLabel ?? " "}</Text>
            {isFetching && !isRefetching && (
              <ActivityIndicator size="small" color={colors.accent} />
            )}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.month.next}
            accessibilityState={{ disabled: isCurrent }}
            disabled={isCurrent}
            onPress={() => openMonth(shiftMonth(month, 1))}
            hitSlop={12}
            style={[styles.arrow, isCurrent && styles.arrowDisabled]}
          >
            <TabIcon
              name={{ ios: "chevron.right", android: "chevron_right" }}
              color={colors.text}
            />
          </Pressable>
        </View>

        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && (
          <Text style={styles.error}>
            {t.common.pullToRetry(getErrorMessage(error))}
          </Text>
        )}

        {data && (
          <>
            <View style={styles.summary}>
              <Text style={styles.summaryTotal}>
                {formatCurrency(data.monthTotal)}
              </Text>
              <Text style={styles.summaryCount}>
                {t.common.records(data.count)}
              </Text>
            </View>

            {data.readOnly && (
              <Text style={styles.notice}>{t.month[data.readOnly]}</Text>
            )}

            {data.days.length === 0 ? (
              <Text style={styles.empty}>{t.month.empty}</Text>
            ) : (
              data.days.map((day) => (
                <View key={day.date} style={styles.day}>
                  <View style={styles.dayHeader}>
                    <Text style={styles.dayLabel}>{day.label}</Text>
                    <Text style={styles.dayTotal}>
                      {formatCurrency(day.total)}
                    </Text>
                  </View>
                  {day.expenses.map((expense) => (
                    <ExpenseRow
                      key={expense.id}
                      expense={expense}
                      onPress={
                        expense.canEdit ? () => openExpense(expense) : undefined
                      }
                      onDelete={
                        expense.canDelete
                          ? () => confirmDelete(expense)
                          : undefined
                      }
                    />
                  ))}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* «Збережено» після редагування витрати */}
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  switcher: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowDisabled: {
    opacity: 0.3,
  },
  monthInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  monthLabel: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: "center",
    gap: 4,
  },
  summaryTotal: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
  },
  summaryCount: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
  day: {
    gap: 2,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingTop: 8,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  dayTotal: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
