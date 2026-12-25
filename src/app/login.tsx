import { Link } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { LanguageSwitch } from "@/components/language-switch";
import { colors, radius, screenBackground } from "@/constants/theme";
import { getMessages, useI18n } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import {
  enableBiometricLogin,
  getBiometricEmail,
  isBiometricAvailable,
  signInWithBiometrics,
} from "@/lib/biometric-login";
import { WEB_LINKS } from "@/lib/config";

// 401 — невірні дані, 403 — пошту не підтверджено, 429 — ліміт спроб,
// решта — проблема зі зв'язком чи сервером
function getSignInErrorText(status: number): string {
  const { errors } = getMessages();

  if (status === 401) {
    return errors.invalidCredentials;
  }

  if (status === 403) {
    return errors.emailNotVerified;
  }

  if (status === 429) {
    return errors.tooManyRequests;
  }

  return errors.network;
}

// Після входу паролем пропонуємо вхід за відбитком; вікно лишається й після переходу на головну
function offerBiometricLogin(email: string) {
  const { biometric } = getMessages();

  Alert.alert(biometric.offerTitle, biometric.offerText, [
    { text: biometric.offerNo, style: "cancel" },
    {
      text: biometric.offerYes,
      onPress: () =>
        void enableBiometricLogin(email, biometric.enablePrompt).then(
          (isEnabled) =>
            Alert.alert(isEnabled ? biometric.enabled : biometric.enableFailed),
        ),
    },
  ]);
}

export default function LoginScreen() {
  const { t } = useI18n();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Для кого збережено вхід за відбитком; без відбитка на телефоні — нікого
  const [biometricEmail, setBiometricEmail] = useState(() =>
    isBiometricAvailable() ? getBiometricEmail() : null,
  );
  // З увімкненим відбитком полів спершу немає: від Android 14 Samsung Pass
  // відкривається поверх них, навіть коли автозаповнення для полів вимкнено
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const isBiometricFirst = biometricEmail !== null && !isPasswordOpen;

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError(t.login.required);
      return;
    }

    setError(null);
    setLoading(true);

    const credentials = { email: email.trim().toLowerCase(), password };

    try {
      const { error: signInError } = await authClient.signIn.email(credentials);

      // Після успіху useSession оновиться сам, і router відкриє головний екран
      if (signInError) {
        setError(getSignInErrorText(signInError.status));
        return;
      }

      if (isBiometricAvailable() && biometricEmail !== credentials.email) {
        offerBiometricLogin(credentials.email);
      }
    } catch {
      // Мережа недоступна або вийшов тайм-аут
      setError(getSignInErrorText(0));
    } finally {
      setLoading(false);
    }
  };

  const openPassword = () => {
    setError(null);
    setIsPasswordOpen(true);
  };

  const handleBiometric = async () => {
    setIsPasswordOpen(false);
    setError(null);
    setLoading(true);

    const result = await signInWithBiometrics(t.biometric.loginPrompt);

    setLoading(false);

    // Ключ стерто: кнопка входу за відбитком більше не потрібна
    if (result === "invalidated" || result === "revoked") {
      setBiometricEmail(null);
    }

    const messages: Partial<Record<typeof result, string>> = {
      invalidated: t.biometric.invalidated,
      revoked: t.biometric.revoked,
      failed: t.biometric.failed,
      tooManyRequests: t.errors.tooManyRequests,
      network: t.errors.network,
    };

    setError(messages[result] ?? null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={styles.title}>Family Budget</Text>
        <Text style={styles.subtitle}>{t.login.title}</Text>

        {isBiometricFirst ? (
          <View style={styles.form}>
            <Text style={styles.account}>{biometricEmail}</Text>

            {error && <Text style={styles.error}>{error}</Text>}

            <Button
              title={t.biometric.loginButton}
              onPress={handleBiometric}
              loading={loading}
            />

            <Text
              style={styles.formLink}
              accessibilityRole="button"
              onPress={openPassword}
            >
              {t.login.withPassword}
            </Text>
          </View>
        ) : (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder={t.login.email}
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              // Без підказок Samsung Pass та інших менеджерів: є свій вхід за відбитком
              autoComplete="off"
              importantForAutofill="no"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <TextInput
              style={styles.input}
              placeholder={t.login.password}
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="off"
              importantForAutofill="no"
              textContentType="password"
              onSubmitEditing={handleSubmit}
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <Button
              title={t.login.submit}
              onPress={handleSubmit}
              loading={loading}
            />

            {biometricEmail && (
              <Button
                title={t.biometric.loginButton}
                variant="secondary"
                onPress={handleBiometric}
                disabled={loading}
              />
            )}

            {/* Відновлення пароля поки працює через сайт: посилання з листа відкриває веб */}
            <Text
              style={styles.formLink}
              accessibilityRole="link"
              onPress={() => void Linking.openURL(WEB_LINKS.forgotPassword)}
            >
              {t.login.forgot}
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t.login.noAccount}</Text>
          <Link href="/register" replace style={styles.footerLink}>
            {t.login.register}
          </Link>
        </View>

        <View style={styles.language}>
          <LanguageSwitch />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 18,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 32,
  },
  form: {
    gap: 12,
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  account: {
    color: colors.text,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 4,
  },
  formLink: {
    color: colors.accent,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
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
    marginTop: 24,
  },
});
