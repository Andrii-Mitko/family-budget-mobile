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
import { colors, screenBackground } from "@/constants/theme";
import { useDeleteIncome, useUpdateIncome } from "@/hooks/use-income";
import { useI18n } from "@/i18n";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { getCurrentMonth, getTodayIso, shiftMonth } from "@/lib/format";
import { INCOME_COLOR } from "@/lib/group-colors";

type Params = {
  id: string;
  title: string;
  amount: string;
  date: string;
  comment: string;
  canDelete: string;
};

export default function EditIncomeScreen() {
  const { t } = useI18n();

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
      errors.title = [t.income.titleRequired];
    }

    if (!amount) {
      errors.amount = [t.common.amountRequired];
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
    Alert.alert(t.income.deleteTitle, t.common.cannotUndo, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.delete,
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
          tone={INCOME_COLOR}
          style={styles.amount}
          value={amountInput}
          onChangeText={setAmountInput}
          keyboardType="decimal-pad"
          accessibilityLabel={t.common.amountLabel}
          error={fieldErrors.amount?.[0]}
        />

        <TextField
          tone={INCOME_COLOR}
          placeholder={t.income.titleShort}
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
          tone={INCOME_COLOR}
          placeholder={t.common.commentPlaceholder}
          value={comment}
          onChangeText={setComment}
          maxLength={200}
          error={fieldErrors.comment?.[0]}
        />

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title={t.common.save}
            onPress={handleSave}
            loading={updateIncome.isPending}
          />
          {params.canDelete === "1" && (
            <Button
              title={t.common.delete}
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
    ...screenBackground,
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
