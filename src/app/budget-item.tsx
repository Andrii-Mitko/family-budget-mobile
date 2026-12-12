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
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors } from "@/constants/theme";
import {
  useAddBudgetItem,
  useDeleteBudgetItem,
  useUpdateBudgetItem,
  useUpdatePreviousItem,
} from "@/hooks/use-settings";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import type { BudgetItemType } from "@/types/api";

type Params = {
  // add — нова стаття, edit — поточна, previous — стаття минулого місяця
  mode: "add" | "edit" | "previous";
  type: BudgetItemType;
  id: string;
  title: string;
  amount: string;
};

const TITLES: Record<Params["mode"], Record<BudgetItemType, string>> = {
  add: { income: "Новий постійний дохід", fixed: "Нова постійна витрата" },
  edit: { income: "Постійний дохід", fixed: "Постійна витрата" },
  previous: {
    income: "Дохід минулого місяця",
    fixed: "Витрата минулого місяця",
  },
};

const PLACEHOLDERS: Record<BudgetItemType, string> = {
  income: "Назва, наприклад: зарплата",
  fixed: "Назва, наприклад: квартплата",
};

export default function BudgetItemScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<Params>();

  const addItem = useAddBudgetItem();
  const updateItem = useUpdateBudgetItem();
  const updatePrevious = useUpdatePreviousItem();
  const deleteItem = useDeleteBudgetItem();

  const [title, setTitle] = useState(params.title);
  const [amountInput, setAmountInput] = useState(params.amount);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Заголовок залежить від того, що редагуємо
  useLayoutEffect(() => {
    navigation.setOptions({ title: TITLES[params.mode][params.type] });
  }, [navigation, params.mode, params.type]);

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
      errors.title = ["Вкажіть назву"];
    }

    if (!amount) {
      errors.amount = ["Вкажіть суму більшу за нуль"];
    }

    setFieldErrors(errors);
    setFormError(null);

    if (!amount || Object.keys(errors).length > 0) {
      return;
    }

    const item = { title: title.trim(), amount };
    const options = { onSuccess: () => router.back(), onError };

    if (params.mode === "add") {
      addItem.mutate({ ...item, type: params.type }, options);
    } else if (params.mode === "previous") {
      updatePrevious.mutate({ ...item, id: params.id }, options);
    } else {
      updateItem.mutate({ ...item, id: params.id }, options);
    }
  };

  const handleDelete = () =>
    Alert.alert(
      "Видалити статтю?",
      "Минулі місяці збережуть її суму, а з поточного вона зникне.",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: () =>
            deleteItem.mutate(params.id, {
              onSuccess: () => router.back(),
              onError,
            }),
        },
      ],
    );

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
          <Text style={styles.hint}>
            Зміна стосується лише минулого місяця. Залишок, перенесений у
            поточний, перерахується сам.
          </Text>
        )}

        <TextField
          style={styles.amount}
          placeholder="0 ₴"
          value={amountInput}
          onChangeText={setAmountInput}
          keyboardType="decimal-pad"
          accessibilityLabel="Сума, гривень"
          error={fieldErrors.amount?.[0]}
        />

        <TextField
          placeholder={PLACEHOLDERS[params.type]}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          error={fieldErrors.title?.[0]}
        />

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button title="Зберегти" onPress={handleSave} loading={isSaving} />
          {params.mode === "edit" && (
            <Button
              title="Видалити"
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
    backgroundColor: colors.background,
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
