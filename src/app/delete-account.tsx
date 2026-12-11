import { useQueryClient } from "@tanstack/react-query";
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
import { TextField } from "@/components/text-field";
import { colors, radius } from "@/constants/theme";
import { useDeleteAccount, useMe } from "@/hooks/use-profile";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";

// Ті самі попередження, що в профілі на сайті
const WARNING = {
  owner:
    "Ви власник, тому буде видалено всю сім’ю: усі витрати, доходи, історію та акаунти всіх учасників. Цю дію не можна скасувати.",
  member:
    "Ваш акаунт і профіль буде видалено назавжди. Ваші витрати залишаться в сім’ї без вашого імені.",
} as const;

export default function DeleteAccountScreen() {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const deleteAccount = useDeleteAccount();

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isOwner = me?.role === "owner";
  const title = isOwner ? "Видалити сім’ю" : "Видалити акаунт";

  const submit = () =>
    deleteAccount.mutate(password, {
      onSuccess: async () => {
        // Сесію на сервері вже видалено; прибираємо її й кеш на телефоні,
        // і застосунок сам перейде на екран входу
        await authClient.signOut().catch(() => undefined);
        queryClient.clear();
      },
      onError: (mutationError) => setError(getErrorMessage(mutationError)),
    });

  const handleDelete = () => {
    if (!password) {
      setError("Введіть пароль для підтвердження");
      return;
    }

    setError(null);

    // Друге підтвердження: дію не можна скасувати
    Alert.alert(`${title}?`, "Цю дію не можна скасувати.", [
      { text: "Скасувати", style: "cancel" },
      { text: title, style: "destructive", onPress: submit },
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
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            {isOwner ? WARNING.owner : WARNING.member}
          </Text>
        </View>

        {isOwner && (
          <Text style={styles.hint}>
            Перед видаленням можна зберегти дані: «Профіль» → «Завантажити CSV».
          </Text>
        )}

        <TextField
          placeholder="Введіть пароль для підтвердження"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          error={error ?? undefined}
          onSubmitEditing={handleDelete}
        />

        <Button
          title={`${title} назавжди`}
          onPress={handleDelete}
          loading={deleteAccount.isPending}
        />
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
  warning: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    padding: 16,
  },
  warningText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
