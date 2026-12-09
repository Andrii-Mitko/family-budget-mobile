import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { CategoryPicker } from "@/components/category-picker";
import { DateField } from "@/components/date-field";
import { TextField } from "@/components/text-field";
import { colors } from "@/constants/theme";
import {
  useDeleteExpense,
  useTodayExpenses,
  useUpdateExpense,
} from "@/hooks/use-expenses";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { getCurrentMonth, getTodayIso, shiftMonth } from "@/lib/format";

type Params = {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: string;
  date: string;
  comment: string;
  canDelete: string;
};

export default function EditExpenseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();

  // Категорії беремо з кешу екрана "Витрати"
  const { data } = useTodayExpenses();
  const updateExpense = useUpdateExpense(params.id);
  const deleteExpense = useDeleteExpense();

  const [categoryId, setCategoryId] = useState(params.categoryId);
  const [amountInput, setAmountInput] = useState(params.amount);
  const [date, setDate] = useState(params.date);
  const [comment, setComment] = useState(params.comment);
  const [dateError, setDateError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Приховану категорію немає серед чіпів, але сервер дозволяє її залишити
  const isHiddenCategory =
    data !== undefined &&
    categoryId === params.categoryId &&
    !data.groups.some((group) =>
      group.categories.some((category) => category.id === categoryId),
    );

  const handleSave = () => {
    const amount = parseAmount(amountInput);

    if (!amount) {
      setFormError("Вкажіть суму більшу за нуль");
      return;
    }

    setFormError(null);
    setDateError(null);

    updateExpense.mutate(
      { categoryId, amount, date, comment: comment.trim() || undefined },
      {
        onSuccess: () => router.back(),
        onError: (error) => {
          // Помилки дати показуємо під полем дати
          if (error instanceof ApiRequestError && error.code === "futureDate") {
            setDateError(getErrorMessage(error));
            return;
          }

          setFormError(getErrorMessage(error));
        },
      },
    );
  };

  const handleDelete = () => {
    Alert.alert("Видалити витрату?", "Цю дію не можна скасувати.", [
      { text: "Скасувати", style: "cancel" },
      {
        text: "Видалити",
        style: "destructive",
        onPress: () =>
          deleteExpense.mutate(params.id, {
            onSuccess: () => router.back(),
            onError: (error) => setFormError(getErrorMessage(error)),
          }),
      },
    ]);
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
      >
        <TextField
          style={styles.amount}
          value={amountInput}
          onChangeText={setAmountInput}
          keyboardType="decimal-pad"
          accessibilityLabel="Сума, гривень"
        />

        <DateField
          value={date}
          onChange={setDate}
          minimumDate={`${shiftMonth(getCurrentMonth(), -1)}-01`}
          maximumDate={getTodayIso()}
          error={dateError ?? undefined}
        />

        <TextField
          placeholder="Коментар (необов’язково)"
          value={comment}
          onChangeText={setComment}
          maxLength={200}
        />

        {isHiddenCategory && (
          <Text style={styles.note}>
            Зараз: {params.categoryName} (категорію приховано). Залиште як є
            або оберіть іншу.
          </Text>
        )}

        {data && (
          <CategoryPicker
            groups={data.groups}
            selectedId={categoryId}
            onSelect={setCategoryId}
          />
        )}

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title="Зберегти"
            onPress={handleSave}
            loading={updateExpense.isPending}
          />
          {params.canDelete === "1" && (
            <Button
              title="Видалити"
              variant="secondary"
              onPress={handleDelete}
              loading={deleteExpense.isPending}
            />
          )}
        </View>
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
    gap: 16,
  },
  amount: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    minHeight: 64,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  actions: {
    gap: 12,
  },
});
