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
import { useI18n } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";

export default function DeleteAccountScreen() {
  const { t } = useI18n();

  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const deleteAccount = useDeleteAccount();

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isOwner = me?.role === "owner";
  const title = isOwner ? t.profile.deleteFamily : t.profile.deleteAccount;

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
      setError(t.deleteAccount.passwordRequired);
      return;
    }

    setError(null);

    // Друге підтвердження: дію не можна скасувати
    Alert.alert(`${title}?`, t.common.cannotUndo, [
      { text: t.common.cancel, style: "cancel" },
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
            {isOwner
              ? t.deleteAccount.ownerWarning
              : t.deleteAccount.memberWarning}
          </Text>
        </View>

        {isOwner && (
          <Text style={styles.hint}>{t.deleteAccount.exportHint}</Text>
        )}

        <TextField
          placeholder={t.deleteAccount.passwordPlaceholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          error={error ?? undefined}
          onSubmitEditing={handleDelete}
        />

        <Button
          title={t.deleteAccount.forever(title)}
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
