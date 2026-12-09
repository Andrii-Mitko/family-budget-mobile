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
import { DateField } from "@/components/date-field";
import { TextField } from "@/components/text-field";
import { colors } from "@/constants/theme";
import { useDeleteIncome, useUpdateIncome } from "@/hooks/use-income";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { getCurrentMonth, getTodayIso, shiftMonth } from "@/lib/format";

type Params = {
  id: string;
  title: string;
  amount: string;
  date: string;
  comment: string;
  canDelete: string;
};

export default function EditIncomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const updateIncome = useUpdateIncome(params.id);
  const deleteIncome = useDeleteIncome();

  const [title, setTitle] = useState(params.title);
  const [amountInput, setAmountInput] = useState(params.amount);
  const [date, setDate] = useState(params.date);
  const [comment, setComment] = useState(params.comment);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = () => {
    const amount = parseAmount(amountInput);
    const errors: FieldErrors = {};

    if (!title.trim()) {
      errors.title = ["Вкажіть назву доходу"];
    }

    if (!amount) {
      errors.amount = ["Вкажіть суму більшу за нуль"];
    }

    setFieldErrors(errors);
    setFormError(null);

    if (!amount || Object.keys(errors).length > 0) {
      return;
    }

    updateIncome.mutate(
      {
        title: title.trim(),
        amount,
        date,
        comment: comment.trim() || undefined,
      },
      {
        onSuccess: () => router.back(),
        onError: (error) => {
          if (error instanceof ApiRequestError) {
            if (error.code === "validation") {
              setFieldErrors(error.fieldErrors);
              return;
            }

            if (error.code === "futureDate") {
              setFieldErrors({ date: [getErrorMessage(error)] });
              return;
            }
          }

          setFormError(getErrorMessage(error));
        },
      },
    );
  };

  const handleDelete = () => {
    Alert.alert("Видалити дохід?", "Цю дію не можна скасувати.", [
      { text: "Скасувати", style: "cancel" },
      {
        text: "Видалити",
        style: "destructive",
        onPress: () =>
          deleteIncome.mutate(params.id, {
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
          error={fieldErrors.amount?.[0]}
        />

        <TextField
          placeholder="Назва"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          error={fieldErrors.title?.[0]}
        />

        <DateField
          value={date}
          onChange={setDate}
          minimumDate={`${shiftMonth(getCurrentMonth(), -1)}-01`}
          maximumDate={getTodayIso()}
          error={fieldErrors.date?.[0]}
        />

        <TextField
          placeholder="Коментар (необов’язково)"
          value={comment}
          onChangeText={setComment}
          maxLength={200}
          error={fieldErrors.comment?.[0]}
        />

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title="Зберегти"
            onPress={handleSave}
            loading={updateIncome.isPending}
          />
          {params.canDelete === "1" && (
            <Button
              title="Видалити"
              variant="secondary"
              onPress={handleDelete}
              loading={deleteIncome.isPending}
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
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  actions: {
    gap: 12,
  },
});
