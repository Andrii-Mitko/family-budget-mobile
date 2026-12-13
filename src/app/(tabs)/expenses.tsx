import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { CategoryPicker } from "@/components/category-picker";
import { DateField } from "@/components/date-field";
import { ExpenseRow } from "@/components/expense-row";
import { colors, radius } from "@/constants/theme";
import { useConfirmDeleteExpense } from "@/hooks/use-confirm-delete-expense";
import { useAddExpense, useTodayExpenses } from "@/hooks/use-expenses";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { parseAmount } from "@/lib/amount";
import { getErrorMessage } from "@/lib/errors";
import {
  formatCurrency,
  formatDayLabel,
  getCurrentMonth,
  getTodayIso,
  shiftMonth,
} from "@/lib/format";
import { useI18n } from "@/i18n";

export default function ExpensesScreen() {
  const { t } = useI18n();

  const { data, error, isPending, isRefetching, refetch } = useTodayExpenses();
  const addExpense = useAddExpense();
  const confirmDelete = useConfirmDeleteExpense();
  const { openExpense } = useOpenEditor();

  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState("");
  const [comment, setComment] = useState("");
  const [date, setDate] = useState(getTodayIso);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleAdd = () => {
    const amount = parseAmount(amountInput);

    if (!amount) {
      setFormError(t.common.amountRequired);
      return;
    }

    if (!categoryId) {
      setFormError(t.expenses.categoryRequired);
      return;
    }

    setFormError(null);
    setNotice(null);

    addExpense.mutate(
      { categoryId, amount, date, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          // Витрата за інший день не з'явиться в "Сьогодні", тому підказуємо, де її шукати
          if (date !== getTodayIso()) {
            setNotice(t.expenses.addedFor(formatDayLabel(date)));
          }

          setAmountInput("");
          setComment("");
          setCategoryId(null);
          setDate(getTodayIso());
        },
        onError: (mutationError) =>
          setFormError(getErrorMessage(mutationError)),
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.accent}
          />
        }
      >
        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && (
          <Text style={styles.error}>
            {t.common.pullToRetry(getErrorMessage(error))}
          </Text>
        )}

        {data && (
          <>
            <View style={styles.card}>
              <TextInput
                style={styles.amountInput}
                placeholder="0 ₴"
                placeholderTextColor={colors.textMuted}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="decimal-pad"
                accessibilityLabel={t.common.amountLabel}
              />
              <TextInput
                style={styles.input}
                placeholder={t.common.commentPlaceholder}
                placeholderTextColor={colors.textMuted}
                value={comment}
                onChangeText={setComment}
                maxLength={200}
              />
              <DateField
                value={date}
                onChange={setDate}
                minimumDate={`${shiftMonth(getCurrentMonth(), -1)}-01`}
                maximumDate={getTodayIso()}
              />
            </View>

            <CategoryPicker
              groups={data.groups}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />

            {formError && <Text style={styles.error}>{formError}</Text>}
            {notice && <Text style={styles.notice}>{notice}</Text>}

            <Button
              title={t.expenses.submit}
              onPress={handleAdd}
              loading={addExpense.isPending}
            />

            <View style={styles.today}>
              <View style={styles.todayHeader}>
                <Text style={styles.todayTitle}>{t.expenses.today}</Text>
                <Text style={styles.todayTotal}>
                  {t.common.total(formatCurrency(data.dayTotal))}
                </Text>
              </View>

              {data.expenses.length === 0 ? (
                <Text style={styles.empty}>{t.expenses.empty}</Text>
              ) : (
                data.expenses.map((expense) => (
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
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  amountInput: {
    color: colors.text,
    fontSize: 40,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 8,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 14,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  today: {
    gap: 4,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  todayTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  todayTotal: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
});
