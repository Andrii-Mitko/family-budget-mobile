import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useLayoutEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { GROUP_ICONS } from "@/constants/group-icons";
import { colors, radius } from "@/constants/theme";
import {
  useAddGroup,
  useRemoveGroup,
  useUpdateGroup,
} from "@/hooks/use-categories";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";

type Params = {
  mode: "add" | "edit";
  id?: string;
  name?: string;
  // Порожній рядок — розділ без іконки
  icon?: string;
  // "1", якщо за розділом уже є витрати
  isUsed?: string;
};

export default function GroupFormScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<Params>();
  const isEdit = params.mode === "edit";
  const isUsed = params.isUsed === "1";

  const addGroup = useAddGroup();
  const updateGroup = useUpdateGroup();
  const removeGroup = useRemoveGroup();

  const [name, setName] = useState(params.name ?? "");
  const [icon, setIcon] = useState<string | null>(params.icon || null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Розділ" : "Новий розділ" });
  }, [navigation, isEdit]);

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
      setFieldErrors({ name: ["Вкажіть назву"] });
      return;
    }

    setFieldErrors({});

    const group = { name: trimmed, icon };
    const options = { onSuccess: () => router.back(), onError };

    if (isEdit && params.id) {
      updateGroup.mutate({ ...group, id: params.id }, options);
    } else {
      addGroup.mutate(group, options);
    }
  };

  const handleRemove = () => {
    const id = params.id;

    if (!id) {
      return;
    }

    Alert.alert(
      isUsed ? "Приховати розділ?" : "Видалити розділ?",
      isUsed
        ? "За розділом є витрати, тому він сховається разом із використаними категоріями. Решта категорій видалиться. Повернути розділ можна з цього ж екрана."
        : "Розділ і всі його категорії буде видалено.",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: isUsed ? "Приховати" : "Видалити",
          style: "destructive",
          onPress: () =>
            removeGroup.mutate(id, {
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
        <TextField
          placeholder="Назва, наприклад: Продукти"
          value={name}
          onChangeText={setName}
          maxLength={50}
          error={fieldErrors.name?.[0]}
        />

        <Text style={styles.label}>Іконка</Text>
        <View style={styles.icons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Без іконки"
            accessibilityState={{ selected: icon === null }}
            onPress={() => setIcon(null)}
            style={[styles.icon, icon === null && styles.iconSelected]}
          >
            <Text style={styles.noIcon}>—</Text>
          </Pressable>
          {GROUP_ICONS.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: icon === item }}
              onPress={() => setIcon(item)}
              style={[styles.icon, icon === item && styles.iconSelected]}
            >
              <Text style={styles.iconText}>{item}</Text>
            </Pressable>
          ))}
        </View>

        {formError && <Text style={styles.error}>{formError}</Text>}

        <View style={styles.actions}>
          <Button
            title="Зберегти"
            onPress={handleSave}
            loading={addGroup.isPending || updateGroup.isPending}
          />
          {isEdit && (
            <Button
              title={isUsed ? "Приховати розділ" : "Видалити розділ"}
              variant="secondary"
              onPress={handleRemove}
              loading={removeGroup.isPending}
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
  label: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  icons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSelected: {
    borderColor: colors.accent,
    borderWidth: 2,
  },
  iconText: {
    fontSize: 24,
  },
  noIcon: {
    color: colors.textMuted,
    fontSize: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  actions: {
    gap: 12,
  },
});
