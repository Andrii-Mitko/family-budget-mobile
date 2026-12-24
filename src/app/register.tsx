import { Link, router } from "expo-router";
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
import { LanguageSwitch } from "@/components/language-switch";
import { StatusScreen } from "@/components/status-screen";
import { TextField } from "@/components/text-field";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useRegister } from "@/hooks/use-register";
import { useI18n } from "@/i18n";
import { ApiRequestError, type FieldErrors } from "@/lib/api";
import { WEB_LINKS } from "@/lib/config";
import { getErrorMessage } from "@/lib/errors";

type Mode = "create" | "join";

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterScreen() {
  const { t } = useI18n();

  const register = useRegister();

  const [mode, setMode] = useState<Mode>("create");
  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  // Пошта, на яку пішов лист підтвердження: тоді замість форми підказка
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Швидка перевірка до запиту; остаточно все перевіряє сервер
  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (mode === "create" && familyName.trim().length < 2) {
      errors.familyName = [t.register.familyNameRequired];
    }

    if (mode === "join" && !inviteCode.trim()) {
      errors.inviteCode = [t.register.inviteCodeRequired];
    }

    if (!displayName.trim()) {
      errors.displayName = [t.register.displayNameRequired];
    }

    if (!email.trim()) {
      errors.email = [t.register.emailRequired];
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = [t.register.passwordTooShort(MIN_PASSWORD_LENGTH)];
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
        // Увійти можна лише після посилання з листа
        onSuccess: () => setSentTo(account.email),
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

  if (sentTo) {
    return (
      <StatusScreen
        icon={{ ios: "envelope", android: "mail" }}
        title={t.register.checkEmailTitle}
        text={t.register.checkEmailText(sentTo)}
        actionTitle={t.register.toLogin}
        onAction={() => router.replace("/login")}
      />
    );
  }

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
          <Text style={styles.title}>{t.register.title}</Text>

          <View style={styles.switcher} accessibilityRole="radiogroup">
            {(
              [
                ["create", t.register.create],
                ["join", t.register.join],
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
            {mode === "create" ? t.register.createHint : t.register.joinHint}
          </Text>

          <View style={styles.form}>
            {mode === "create" ? (
              <TextField
                placeholder={t.register.familyName}
                value={familyName}
                onChangeText={setFamilyName}
                error={fieldError("familyName")}
                maxLength={50}
              />
            ) : (
              <TextField
                placeholder={t.register.inviteCode}
                value={inviteCode}
                onChangeText={setInviteCode}
                error={fieldError("inviteCode")}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={12}
              />
            )}

            <TextField
              placeholder={t.register.displayName}
              value={displayName}
              onChangeText={setDisplayName}
              error={fieldError("displayName")}
              autoComplete="name"
              textContentType="givenName"
              maxLength={50}
            />
            <TextField
              placeholder={t.register.email}
              value={email}
              onChangeText={setEmail}
              error={fieldError("email")}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <TextField
              placeholder={t.register.password}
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
              title={t.register.submit}
              onPress={handleSubmit}
              loading={register.isPending}
            />

            <Text style={styles.consent}>
              {t.register.agreeStart}
              <Text
                style={styles.link}
                onPress={() => void Linking.openURL(WEB_LINKS.terms)}
              >
                {t.register.terms}
              </Text>
              {t.register.and}
              <Text
                style={styles.link}
                onPress={() => void Linking.openURL(WEB_LINKS.privacy)}
              >
                {t.register.privacy}
              </Text>
              .
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t.register.haveAccount}</Text>
            <Link href="/login" replace style={styles.footerLink}>
              {t.register.login}
            </Link>
          </View>

          <View style={styles.language}>
            <LanguageSwitch />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    ...screenBackground,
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
  language: {
    alignItems: "center",
    marginTop: 16,
  },
});
