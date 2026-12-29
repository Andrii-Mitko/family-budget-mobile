import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CarryoverRow } from "@/components/carryover-row";
import { ExpenseRow } from "@/components/expense-row";
import { IncomeRow } from "@/components/income-row";
import { ItemRow } from "@/components/item-row";
import { Section } from "@/components/section";
import { Toast } from "@/components/toast";
import { colors, screenBackground } from "@/constants/theme";
import { useConfirmDeleteExpense } from "@/hooks/use-confirm-delete-expense";
import { useConfirmDeleteIncome } from "@/hooks/use-confirm-delete-income";
import { useMonthExpenses } from "@/hooks/use-expenses";
import { useMonthIncome } from "@/hooks/use-income";
import { useOpenBudgetItem } from "@/hooks/use-open-budget-item";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { isCarryover } from "@/lib/carryover";
import { getErrorMessage } from "@/lib/errors";
import {
  formatCurrency,
  formatMonth,
  getCurrentMonth,
  shiftMonth,
} from "@/lib/format";

// Усе за минулий місяць: постійні статті, разові доходи й витрати.
// Змінює лише власник, як на сайті; залишок у поточному місяці перераховується сам
export default function PreviousMonthScreen() {
  const { t } = useI18n();

  const month = shiftMonth(getCurrentMonth(), -1);

  const settings = useSettings();
  const income = useMonthIncome(month);
  const expenses = useMonthExpenses(month);

  const openItem = useOpenBudgetItem();
  const { openExpense, openIncome } = useOpenEditor();
  const confirmDeleteExpense = useConfirmDeleteExpense();
  const confirmDeleteIncome = useConfirmDeleteIncome();

  const queries = [settings, income, expenses];
  const isPending = queries.some((query) => query.isPending);
  const isRefetching = queries.some((query) => query.isRefetching);
  const error = queries.find((query) => query.error)?.error;

  const previous = settings.data?.previous;

  // Залишок із позаминулого місяця стоїть серед постійних доходів
  const entries = income.data?.entries ?? [];
  const carryovers = entries.filter(isCarryover);
  const oneOffIncome = entries.filter((entry) => !isCarryover(entry));

  const refetchAll = () => {
    void settings.refetch();
    void income.refetch();
    void expenses.refetch();
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetchAll}
            tintColor={colors.accent}
          />
        }
      >
        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

        <Text style={styles.hint}>
          {t.previousMonth.hint(formatMonth(`${month}-01`))}
        </Text>

        {previous && (
          <>
            <Section title={t.previousMonth.income}>
              {previous.income.length + carryovers.length === 0 && (
                <Text style={styles.emptyRow}>{t.common.none}</Text>
              )}
              {previous.income.map((item) => (
                <ItemRow
                  key={item.id}
                  title={item.title}
                  amount={item.amount}
                  onPress={() => openItem("previous", "income", item)}
                />
              ))}
              {carryovers.map((entry) => (
                <CarryoverRow key={entry.id} entry={entry} />
              ))}
            </Section>

            <Section title={t.previousMonth.fixed}>
              {previous.fixed.length === 0 && (
                <Text style={styles.emptyRow}>{t.common.none}</Text>
              )}
              {previous.fixed.map((item) => (
                <ItemRow
                  key={item.id}
                  title={item.title}
                  amount={item.amount}
                  onPress={() => openItem("previous", "fixed", item)}
                />
              ))}
            </Section>
          </>
        )}

        {income.data && (
          <Section
            title={t.previousMonth.oneOff}
            description={t.previousMonth.total(
              formatCurrency(income.data.total),
            )}
          >
            {oneOffIncome.length === 0 && (
              <Text style={styles.emptyRow}>{t.common.none}</Text>
            )}
            {oneOffIncome.map((entry) => (
              <IncomeRow
                key={entry.id}
                entry={entry}
                onPress={entry.canEdit ? () => openIncome(entry) : undefined}
                onDelete={
                  entry.canDelete ? () => confirmDeleteIncome(entry) : undefined
                }
              />
            ))}
          </Section>
        )}

        {expenses.data && (
          <Section
            title={t.previousMonth.expenses}
            description={t.previousMonth.total(
              formatCurrency(expenses.data.monthTotal),
            )}
          >
            {expenses.data.days.length === 0 && (
              <Text style={styles.emptyRow}>{t.common.none}</Text>
            )}
            {expenses.data.days.map((day) => (
              <View key={day.date}>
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
                        ? () => confirmDeleteExpense(expense)
                        : undefined
                    }
                  />
                ))}
              </View>
            ))}
          </Section>
        )}

        <Text style={styles.hint}>{t.previousMonth.addHint}</Text>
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
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  emptyRow: {
    color: colors.textMuted,
    fontSize: 14,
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
