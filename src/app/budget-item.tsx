import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AmountField } from "@/components/amount-field";
import { Button } from "@/components/button";
import { ScheduleFields, type Schedule } from "@/components/schedule-fields";
import { TextField } from "@/components/text-field";
import { colors, screenBackground } from "@/constants/theme";
import {
  useAddBudgetItem,
  useDeleteBudgetItem,
  useUpdateBudgetItem,
  useUpdatePreviousItem,
} from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { FIXED_COLOR, INCOME_COLOR } from "@/lib/group-colors";
import type { BudgetItemType } from "@/types/api";

type Params = {
  // add — нова стаття, edit — поточна, previous — стаття минулого місяця
  mode: "add" | "edit" | "previous";
  type: BudgetItemType;
  id: string;
  title: string;
  amount: string;
  // Порожньо — дату вимкнено; "1" — нагадування ввімкнено
  day: string;
  remindApp: string;
  remindEmail: string;
};

export default function BudgetItemScreen() {
  const { t } = useI18n();

  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<Params>();

  const addItem = useAddBudgetItem();
  const updateItem = useUpdateBudgetItem();
  const updatePrevious = useUpdatePreviousItem();
  const deleteItem = useDeleteBudgetItem();

  const [title, setTitle] = useState(params.title);
  const [amountInput, setAmountInput] = useState(params.amount);
  const [schedule, setSchedule] = useState<Schedule>({
    day: params.day ? Number(params.day) : null,
    remindApp: params.remindApp === "1",
    remindEmail: params.remindEmail === "1",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Заголовок залежить від того, що редагуємо
  useLayoutEffect(() => {
    navigation.setOptions({
      title: t.budgetItem.titles[params.mode][params.type],
    });
  }, [navigation, params.mode, params.type, t]);

  const onError = (error: Error) => {
    if (error instanceof ApiRequestError && error.code === "validation") {
      setFieldErrors(error.fieldErrors);
      return;
    }

    setFormError(getErrorMessage(error));
  };

  const handleSave = () => {
    const amount = parseAmount(amountInput);
    const errors: FieldErrors = {};

    if (!title.trim()) {
      errors.title = [t.common.nameRequired];
    }

    if (!amount) {
      errors.amount = [t.common.amountRequired];
    }

    setFieldErrors(errors);
    setFormError(null);

    if (!amount || Object.keys(errors).length > 0) {
      return;
    }

    const item = { title: title.trim(), amount };
    const options = { onSuccess: () => router.back(), onError };

    if (params.mode === "add") {
      addItem.mutate({ ...item, ...schedule, type: params.type }, options);
    } else if (params.mode === "previous") {
      updatePrevious.mutate({ ...item, id: params.id }, options);
    } else {
      updateItem.mutate({ ...item, ...schedule, id: params.id }, options);
    }
  };

  const handleDelete = () =>
    Alert.alert(t.budgetItem.deleteTitle, t.budgetItem.deleteMessage, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.delete,
        style: "destructive",
        onPress: () =>
          deleteItem.mutate(params.id, {
            onSuccess: () => router.back(),
            onError,
          }),
      },
    ]);

  const tone = params.type === "income" ? INCOME_COLOR : FIXED_COLOR;
  const isSaving =
    addItem.isPending || updateItem.isPending || updatePrevious.isPending;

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
        {params.mode === "previous" && (
          <Text style={styles.hint}>{t.budgetItem.previousHint}</Text>
        )}

        <AmountField
          value={amountInput}
          onChangeText={setAmountInput}
          tone={tone}
          error={fieldErrors.amount?.[0]}
        />

        <TextField
          tone={tone}
          placeholder={t.budgetItem.placeholders[params.type]}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          error={fieldErrors.title?.[0]}
        />

        {params.mode !== "previous" && (
          <ScheduleFields
            type={params.type}
            value={schedule}
            onChange={setSchedule}
            error={fieldErrors.day?.[0]}
          />
        )}

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title={t.common.save}
            onPress={handleSave}
            loading={isSaving}
          />
          {params.mode === "edit" && (
            <Button
              title={t.common.delete}
              variant="secondary"
              onPress={handleDelete}
              loading={deleteItem.isPending}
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
  hint: {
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
