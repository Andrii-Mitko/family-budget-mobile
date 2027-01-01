import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { AmountField } from "@/components/amount-field";
import { Button } from "@/components/button";
import { DateField } from "@/components/date-field";
import { TextField } from "@/components/text-field";
import { showToast } from "@/components/toast";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useAddExpense, useTodayExpenses } from "@/hooks/use-expenses";
import { useToday } from "@/hooks/use-today";
import { parseAmount } from "@/lib/amount";
import { getErrorMessage } from "@/lib/errors";
import { findCategory, withSectionColors } from "@/lib/expense-groups";
import { formatDayLabel, shiftMonth } from "@/lib/format";
import { useI18n } from "@/i18n";

// Третій крок: сума, коментар і дата для вибраної категорії
export default function AddExpenseScreen() {
  const { t } = useI18n();
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { data, isPending } = useTodayExpenses();
  const addExpense = useAddExpense();

  const found =
    data && categoryId
      ? findCategory(withSectionColors(data.groups), categoryId)
      : null;

  const [amountInput, setAmountInput] = useState("");
  const [comment, setComment] = useState("");
  const today = useToday();
  // null — сьогодні, навіть якщо форму відкрито ще вчора
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const date = pickedDate ?? today;
  const [formError, setFormError] = useState<string | null>(null);

  const handleAdd = () => {
    if (!found) {
      return;
    }

    const amount = parseAmount(amountInput);

    if (!amount) {
      setFormError(t.common.amountRequired);
      return;
    }

    setFormError(null);

    // Чекаємо відповіді сервера: «Додано» лише тоді, коли витрата справді збережена,
    // а при збої введене лишається у формі
    addExpense.mutate(
      {
        categoryId: found.category.id,
        amount,
        date,
        comment: comment.trim() || undefined,
      },
      {
        onSuccess: () => {
          showToast(
            date === today
              ? t.expenses.added
              : t.expenses.addedFor(formatDayLabel(date)),
          );
          router.dismissAll();
        },
        onError: (mutationError) => {
          setFormError(t.common.notSaved(getErrorMessage(mutationError)));
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: found?.category.name ?? "" }} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {isPending && <ActivityIndicator color={colors.accent} />}

        {data && !found && (
          <Text style={styles.empty}>{t.expenses.categoryMissing}</Text>
        )}

        {found && (
          <>
            <AmountField
              value={amountInput}
              onChangeText={setAmountInput}
              tone={found.group.color}
              autoFocus
            />
            <TextField
              style={styles.input}
              tone={found.group.color}
              placeholder={t.common.commentPlaceholder}
              value={comment}
              onChangeText={setComment}
              maxLength={200}
            />
            <DateField
              value={date}
              onChange={setPickedDate}
              minimumDate={`${shiftMonth(today.slice(0, 7), -1)}-01`}
              maximumDate={today}
            />

            {formError && <Text style={styles.error}>{formError}</Text>}

            <Button
              title={t.expenses.submit}
              onPress={handleAdd}
              loading={addExpense.isPending}
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 12,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 14,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
});
