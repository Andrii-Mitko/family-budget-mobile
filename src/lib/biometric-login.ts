import * as SecureStore from "expo-secure-store";

// Вхід за відбитком: пошта й пароль лежать у захищеному сховищі телефона,
// і прочитати їх можна лише після відбитка (ключ Android Keystore прив'язаний до біометрії)

const CREDENTIALS_KEY = "biometric-login";
// Пошта окремо й без відбитка: щоб знати, що вхід увімкнено, і показати для кого
const EMAIL_KEY = "biometric-login-email";

// Окреме сховище, щоб ключ із відбитком не зачіпав сесію й налаштування
const KEYCHAIN_SERVICE = "family-budget-biometric";

const protectedOptions = (prompt: string): SecureStore.SecureStoreOptions => ({
  requireAuthentication: true,
  authenticationPrompt: prompt,
  keychainService: KEYCHAIN_SERVICE,
});

type Credentials = { email: string; password: string };

// Результат спроби прочитати пароль за відбитком
export type BiometricReadResult =
  | { status: "ok"; credentials: Credentials }
  // Людина закрила вікно відбитка
  | { status: "canceled" }
  // Відбитки на телефоні змінилися: збережений пароль більше не прочитати
  | { status: "invalidated" }
  | { status: "failed" };

// Чи є на телефоні відбиток, яким можна захистити пароль
export function isBiometricAvailable(): boolean {
  try {
    return SecureStore.canUseBiometricAuthentication();
  } catch {
    return false;
  }
}

// Для кого ввімкнено вхід за відбитком; null — не ввімкнено
export function getBiometricEmail(): string | null {
  try {
    return SecureStore.getItem(EMAIL_KEY);
  } catch {
    return null;
  }
}

// Зберегти пошту й пароль; Android одразу попросить відбиток
export async function enableBiometricLogin(
  credentials: Credentials,
  prompt: string,
): Promise<boolean> {
  try {
    await SecureStore.setItemAsync(
      CREDENTIALS_KEY,
      JSON.stringify(credentials),
      protectedOptions(prompt),
    );
    await SecureStore.setItemAsync(EMAIL_KEY, credentials.email);

    return true;
  } catch {
    return false;
  }
}

export async function readBiometricLogin(
  prompt: string,
): Promise<BiometricReadResult> {
  try {
    const value = await SecureStore.getItemAsync(
      CREDENTIALS_KEY,
      protectedOptions(prompt),
    );

    // Сховище повертає null, якщо ключ анульовано новим відбитком
    if (!value) {
      return { status: "invalidated" };
    }

    const parsed: unknown = JSON.parse(value);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "email" in parsed &&
      "password" in parsed &&
      typeof parsed.email === "string" &&
      typeof parsed.password === "string"
    ) {
      return {
        status: "ok",
        credentials: { email: parsed.email, password: parsed.password },
      };
    }

    return { status: "invalidated" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    return message.includes("canceled")
      ? { status: "canceled" }
      : { status: "failed" };
  }
}

// Вимкнути вхід за відбитком і стерти збережений пароль
export async function disableBiometricLogin(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(CREDENTIALS_KEY, {
      keychainService: KEYCHAIN_SERVICE,
    }).catch(() => undefined),
    SecureStore.deleteItemAsync(EMAIL_KEY).catch(() => undefined),
  ]);
}
