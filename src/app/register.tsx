import { Link } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, radius } from "@/constants/theme";
import { useRegister } from "@/hooks/use-register";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { WEB_LINKS } from "@/lib/config";
import { getErrorMessage } from "@/lib/errors";

type Mode = "create" | "join";

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterScreen() {
  const register = useRegister();

  const [mode, setMode] = useState<Mode>("create");
  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Швидка перевірка до запиту; остаточно все перевіряє сервер
  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (mode === "create" && familyName.trim().length < 2) {
      errors.familyName = ["Вкажіть прізвище сім’ї"];
    }

    if (mode === "join" && !inviteCode.trim()) {
      errors.inviteCode = ["Вкажіть код сім’ї"];
    }

    if (!displayName.trim()) {
      errors.displayName = ["Вкажіть ім’я"];
    }

    if (!email.trim()) {
      errors.email = ["Вкажіть пошту"];
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = [`Мінімум ${MIN_PASSWORD_LENGTH} символів`];
    }

    return errors;
  };

  const handleSubmit = () => {
    const errors = validate();

    setFieldErrors(errors);
    setFormError(null);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const account = {
      displayName: displayName.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    register.mutate(
      mode === "create"
        ? { ...account, mode, familyName: familyName.trim() }
        : { ...account, mode, inviteCode: inviteCode.trim() },
      {
        // Після успіху сесія збережеться сама, і router відкриє головний екран
        onError: (error) => {
          if (error instanceof ApiRequestError) {
            if (error.code === "validation") {
              setFieldErrors(error.fieldErrors);
              return;
            }

            if (error.code === "invalidInviteCode") {
              setFieldErrors({ inviteCode: [getErrorMessage(error)] });
              return;
            }
          }

          setFormError(getErrorMessage(error));
        },
      },
    );
  };

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Реєстрація</Text>

          <View style={styles.switcher} accessibilityRole="radiogroup">
            {(
              [
                ["create", "Створити сім’ю"],
                ["join", "Приєднатися"],
              ] as const
            ).map(([value, label]) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === value }}
                onPress={() => {
                  setMode(value);
                  setFieldErrors({});
                }}
                style={[styles.option, mode === value && styles.optionActive]}
              >
                <Text
                  style={[
                    styles.optionText,
                    mode === value && styles.optionTextActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.hint}>
            {mode === "create"
              ? "Ви станете власником сім’ї й зможете запросити інших за кодом."
              : "Введіть код від власника сім’ї. Після реєстрації заявку має підтвердити керуючий."}
          </Text>

          <View style={styles.form}>
            {mode === "create" ? (
              <TextField
                placeholder="Прізвище сім’ї, наприклад: Мітьки"
                value={familyName}
                onChangeText={setFamilyName}
                error={fieldError("familyName")}
                maxLength={50}
              />
            ) : (
              <TextField
                placeholder="Код сім’ї, 8 символів"
                value={inviteCode}
                onChangeText={setInviteCode}
                error={fieldError("inviteCode")}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={12}
              />
            )}

            <TextField
              placeholder="Ваше ім’я"
              value={displayName}
              onChangeText={setDisplayName}
              error={fieldError("displayName")}
              autoComplete="name"
              textContentType="givenName"
              maxLength={50}
            />
            <TextField
              placeholder="Пошта"
              value={email}
              onChangeText={setEmail}
              error={fieldError("email")}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <TextField
              placeholder="Пароль, мінімум 8 символів"
              value={password}
              onChangeText={setPassword}
              error={fieldError("password")}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              onSubmitEditing={handleSubmit}
            />

            {formError && <Text style={styles.error}>{formError}</Text>}

            <Button
              title="Зареєструватися"
              onPress={handleSubmit}
              loading={register.isPending}
            />

            <Text style={styles.consent}>
              Створюючи акаунт, ви погоджуєтесь з{" "}
              <Text
                style={styles.link}
                onPress={() => void Linking.openURL(WEB_LINKS.terms)}
              >
                Умовами використання
              </Text>{" "}
              та{" "}
              <Text
                style={styles.link}
                onPress={() => void Linking.openURL(WEB_LINKS.privacy)}
              >
                Політикою конфіденційності
              </Text>
              .
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Вже є акаунт? </Text>
            <Link href="/login" replace style={styles.footerLink}>
              Увійти
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  switcher: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
  },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: radius.md - 4,
  },
  optionActive: {
    backgroundColor: colors.surfaceSecondary,
  },
  optionText: {
    color: colors.textMuted,
    fontSize: 15,
  },
  optionTextActive: {
    color: colors.text,
    fontWeight: "600",
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  form: {
    gap: 12,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  consent: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  link: {
    color: colors.accent,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  footerLink: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: "600",
  },
});
