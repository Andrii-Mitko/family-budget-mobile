import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import {
  AVATAR_PRESETS,
  AVATAR_PRESET_KEYS,
  parsePreset,
} from "@/constants/avatars";
import { colors, radius } from "@/constants/theme";
import {
  useMe,
  useRemoveAvatar,
  useSetPresetAvatar,
  useUpdateDisplayName,
  useUploadAvatar,
} from "@/hooks/use-profile";
import { ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";
import { exportCsv } from "@/lib/export";

const NAME_MAX_LENGTH = 50;

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const { data: me, isPending } = useMe();

  const updateName = useUpdateDisplayName();
  const setPreset = useSetPresetAvatar();
  const uploadAvatar = useUploadAvatar();
  const removeAvatar = useRemoveAvatar();

  // null — користувач ще нічого не вводив, показуємо поточне ім'я
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const showError = (title: string) => (error: unknown) =>
    Alert.alert(title, getErrorMessage(error));

  const name = nameDraft ?? me?.displayName ?? "";

  const handleSaveName = () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setNameError("Вкажіть ім’я");
      return;
    }

    setNameError(null);
    setNameSaved(false);

    updateName.mutate(trimmed, {
      onSuccess: () => setNameSaved(true),
      onError: (error) =>
        setNameError(
          error instanceof ApiRequestError && error.code === "validation"
            ? (error.fieldErrors.displayName?.[0] ?? getErrorMessage(error))
            : getErrorMessage(error),
        ),
    });
  };

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      // Стискаємо, щоб фото точно вмістилося в ліміт 4 МБ
      quality: 0.7,
    });

    const asset = result.canceled ? null : result.assets[0];

    if (!asset) {
      return;
    }

    uploadAvatar.mutate(
      { uri: asset.uri, mimeType: asset.mimeType ?? "image/jpeg" },
      { onError: showError("Не вдалося завантажити фото") },
    );
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await exportCsv();
    } catch (error) {
      showError("Не вдалося експортувати дані")(error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    // Дані попереднього акаунта не повинні з'явитися в наступного
    queryClient.clear();
  };

  const isAvatarBusy =
    setPreset.isPending || uploadAvatar.isPending || removeAvatar.isPending;
  const currentPreset = parsePreset(me?.avatar);

  if (isPending || !me) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Avatar name={me.displayName} avatar={me.avatar} size={88} />
        <Text style={styles.email}>{session?.user.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Аватар</Text>
        <View style={styles.presets}>
          {AVATAR_PRESET_KEYS.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={AVATAR_PRESETS[key].label}
              accessibilityState={{ selected: currentPreset === key }}
              disabled={isAvatarBusy}
              onPress={() =>
                setPreset.mutate(key, {
                  onError: showError("Не вдалося змінити аватар"),
                })
              }
              style={[
                styles.preset,
                currentPreset === key && styles.presetSelected,
              ]}
            >
              <Avatar name="" avatar={`preset:${key}`} size={44} />
            </Pressable>
          ))}
        </View>
        <Button
          title="Завантажити фото"
          variant="secondary"
          onPress={() => void handlePickPhoto()}
          loading={uploadAvatar.isPending}
          disabled={isAvatarBusy}
        />
        {me.avatar && (
          <Text
            style={styles.link}
            accessibilityRole="button"
            onPress={() =>
              removeAvatar.mutate(undefined, {
                onError: showError("Не вдалося прибрати аватар"),
              })
            }
          >
            Прибрати аватар
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ім’я</Text>
        <TextField
          value={name}
          onChangeText={(value) => {
            setNameDraft(value);
            setNameSaved(false);
          }}
          maxLength={NAME_MAX_LENGTH}
          error={nameError ?? undefined}
          autoComplete="name"
        />
        {nameSaved && <Text style={styles.success}>Ім’я збережено</Text>}
        <Button
          title="Зберегти ім’я"
          onPress={handleSaveName}
          loading={updateName.isPending}
          disabled={name.trim() === me.displayName}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Експорт даних</Text>
        <Text style={styles.cardText}>
          Файл CSV для Excel чи Google Таблиць. Власник отримує всі дані сім’ї,
          керуючий — усі витрати, учасник — свої витрати.
        </Text>
        <Button
          title="Завантажити CSV"
          variant="secondary"
          onPress={() => void handleExport()}
          loading={isExporting}
        />
      </View>

      <Button title="Вийти" variant="secondary" onPress={handleLogout} />

      <Text
        style={styles.danger}
        accessibilityRole="button"
        onPress={() => router.push("/delete-account")}
      >
        {me.role === "owner" ? "Видалити сім’ю" : "Видалити акаунт"}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },
  email: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  cardText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  presets: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  preset: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "transparent",
    padding: 2,
  },
  presetSelected: {
    borderColor: colors.accent,
  },
  link: {
    color: colors.accent,
    fontSize: 15,
    textAlign: "center",
  },
  success: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  danger: {
    color: colors.danger,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 12,
  },
});
