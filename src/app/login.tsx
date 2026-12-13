import { Link } from "expo-router";
import { useState } from "react";
import {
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
import { colors, radius } from "@/constants/theme";
import { getMessages, useI18n } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import { WEB_LINKS } from "@/lib/config";

// 401 — невірні дані, 429 — ліміт спроб, решта — проблема зі зв'язком чи сервером
function getSignInErrorText(status: number): string {
  const { errors } = getMessages();

  if (status === 401) {
    return errors.invalidCredentials;
  }

  if (status === 429) {
    return errors.tooManyRequests;
  }

  return errors.network;
}

export default function LoginScreen() {
  const { t } = useI18n();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError(t.login.required);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      // Після успіху useSession оновиться сам, і router відкриє головний екран
      if (signInError) {
        setError(getSignInErrorText(signInError.status));
      }
    } catch {
      // Мережа недоступна або вийшов тайм-аут
      setError(getSignInErrorText(0));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={styles.title}>Family Budget</Text>
        <Text style={styles.subtitle}>{t.login.title}</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder={t.login.email}
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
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
            autoComplete="password"
            textContentType="password"
            onSubmitEditing={handleSubmit}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Button
            title={t.login.submit}
            onPress={handleSubmit}
            loading={loading}
          />

          {/* Відновлення пароля поки працює через сайт: посилання з листа відкриває веб */}
          <Text
            style={styles.forgot}
            accessibilityRole="link"
            onPress={() => void Linking.openURL(WEB_LINKS.forgotPassword)}
          >
            {t.login.forgot}
          </Text>
        </View>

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
    backgroundColor: colors.background,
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
  forgot: {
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
