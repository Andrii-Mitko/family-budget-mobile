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
import { colors, screenBackground } from "@/constants/theme";
import {
  useAddCategory,
  useRemoveCategory,
  useRenameCategory,
} from "@/hooks/use-categories";
import { useI18n } from "@/i18n";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";

type Params = {
  mode: "add" | "edit";
  groupId: string;
  groupName: string;
  id?: string;
  name?: string;
  // "1", якщо за категорією вже є витрати
  isUsed?: string;
};

export default function CategoryFormScreen() {
  const { t } = useI18n();

  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<Params>();
  const isEdit = params.mode === "edit";
  const isUsed = params.isUsed === "1";

  const addCategory = useAddCategory();
  const renameCategory = useRenameCategory();
  const removeCategory = useRemoveCategory();

  const [name, setName] = useState(params.name ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? t.categoryForm.title : t.categoryForm.newTitle,
    });
  }, [navigation, isEdit, t]);

  const onError = (error: Error) => {
    if (error instanceof ApiRequestError && error.code === "validation") {
      setFieldErrors(error.fieldErrors);
      return;
    }

    setFormError(getErrorMessage(error));
  };

  const handleSave = () => {
    const trimmed = name.trim();

    setFormError(null);

    if (!trimmed) {
      setFieldErrors({ name: [t.common.nameRequired] });
      return;
    }

    setFieldErrors({});

    const options = { onSuccess: () => router.back(), onError };

    if (isEdit && params.id) {
      renameCategory.mutate({ id: params.id, name: trimmed }, options);
    } else {
      addCategory.mutate({ groupId: params.groupId, name: trimmed }, options);
    }
  };

  const handleRemove = () => {
    const id = params.id;

    if (!id) {
      return;
    }

    Alert.alert(
      isUsed ? t.categoryForm.hideTitle : t.categoryForm.deleteTitle,
      isUsed ? t.categoryForm.hideMessage : t.categoryForm.deleteMessage,
      [
        { text: t.common.cancel, style: "cancel" },
        {
          text: isUsed ? t.common.hide : t.common.delete,
          style: "destructive",
          onPress: () =>
            removeCategory.mutate(id, {
              onSuccess: () => router.back(),
              onError,
            }),
        },
      ],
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
      >
        <Text style={styles.label}>
          {t.categoryForm.group(params.groupName)}
        </Text>

        <TextField
          placeholder={t.categoryForm.namePlaceholder}
          value={name}
          onChangeText={setName}
          maxLength={50}
          autoFocus={!isEdit}
          error={fieldErrors.name?.[0]}
        />

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title={t.common.save}
            onPress={handleSave}
            loading={addCategory.isPending || renameCategory.isPending}
          />
          {isEdit && (
            <Button
              title={
                isUsed ? t.categoryForm.hideButton : t.categoryForm.deleteButton
              }
              variant="secondary"
              onPress={handleRemove}
              loading={removeCategory.isPending}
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
  label: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  actions: {
    gap: 12,
  },
});
