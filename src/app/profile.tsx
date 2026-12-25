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
import { LanguageSwitch } from "@/components/language-switch";
import { TextField } from "@/components/text-field";
import { AVATAR_PRESET_KEYS, parsePreset } from "@/constants/avatars";
import { colors, radius, screenBackground } from "@/constants/theme";
import {
  useMe,
  useRemoveAvatar,
  useSetPresetAvatar,
  useUpdateDisplayName,
  useUploadAvatar,
} from "@/hooks/use-profile";
import { useI18n } from "@/i18n";
import { ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import {
  disableBiometricLogin,
  enableBiometricLogin,
  getBiometricEmail,
  isBiometricAvailable,
} from "@/lib/biometric-login";
import { getErrorMessage } from "@/lib/errors";

const NAME_MAX_LENGTH = 50;

export default function ProfileScreen() {
  const { t } = useI18n();

  const router = useRouter();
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
  const [biometricEmail, setBiometricEmail] = useState(getBiometricEmail);
  const [isBiometricBusy, setIsBiometricBusy] = useState(false);

  const toggleBiometric = async () => {
    setIsBiometricBusy(true);

    if (biometricEmail) {
      await disableBiometricLogin();
      setBiometricEmail(null);
    } else if (session) {
      const { email } = session.user;
      const isEnabled = await enableBiometricLogin(
        email,
        t.biometric.enablePrompt,
      );

      if (isEnabled) {
        setBiometricEmail(email);
      } else {
        Alert.alert(t.biometric.enableFailed);
      }
    }

    setIsBiometricBusy(false);
  };

  const showError = (title: string) => (error: unknown) =>
    Alert.alert(title, getErrorMessage(error));

  const name = nameDraft ?? me?.displayName ?? "";

  const handleSaveName = () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setNameError(t.profile.nameRequired);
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
      { onError: showError(t.profile.photoFailed) },
    );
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
        <Text style={styles.cardTitle}>{t.profile.avatar}</Text>
        <View style={styles.presets}>
          {AVATAR_PRESET_KEYS.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={t.profile.avatars[key]}
              accessibilityState={{ selected: currentPreset === key }}
              disabled={isAvatarBusy}
              onPress={() =>
                setPreset.mutate(key, {
                  onError: showError(t.profile.avatarFailed),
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
          title={t.profile.uploadPhoto}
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
                onError: showError(t.profile.removeAvatarFailed),
              })
            }
          >
            {t.profile.removeAvatar}
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.name}</Text>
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
        {nameSaved && <Text style={styles.success}>{t.profile.nameSaved}</Text>}
        <Button
          title={t.profile.saveName}
          onPress={handleSaveName}
          loading={updateName.isPending}
          disabled={name.trim() === me.displayName}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.language}</Text>
        <Text style={styles.cardText}>{t.profile.languageHint}</Text>
        <LanguageSwitch />
      </View>

      {/* Лише на телефонах із відбитком */}
      {isBiometricAvailable() && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.biometric.profileTitle}</Text>
          <Text style={styles.cardText}>
            {biometricEmail
              ? t.biometric.profileOn(biometricEmail)
              : t.biometric.profileOff}
          </Text>
          <Button
            title={biometricEmail ? t.biometric.disable : t.biometric.enable}
            variant="secondary"
            onPress={() => void toggleBiometric()}
            loading={isBiometricBusy}
          />
        </View>
      )}

      <Button
        title={
          me.role === "member"
            ? t.profile.deleteAccount
            : t.profile.deleteAccounts
        }
        variant="dangerOutline"
        onPress={() => router.push("/delete-account")}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    ...screenBackground,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    ...screenBackground,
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
});
