import * as SecureStore from "expo-secure-store";
import { authClient } from "@/lib/auth-client";

// Вхід за відбитком без пароля на телефоні. Сервер видає ключ пристрою, і він
// лежить у захищеному сховищі: прочитати його можна лише після відбитка (ключ
// Android Keystore прив'язаний до біометрії). Ключ міняється на нову сесію,
// а зміна пароля чи вимкнення в профілі робить його недійсним

const TOKEN_KEY = "biometric-device-token";
// Пошта й номер ключа — без відбитка: щоб показати, для кого вхід увімкнено,
// і щоб відкликати ключ. Увійти з ними не можна
const INFO_KEY = "biometric-device-info";

// Окреме сховище, щоб ключ із відбитком не зачіпав сесію й налаштування
const KEYCHAIN_SERVICE = "family-budget-biometric";

// До цієї версії тут лежали пошта й пароль
const LEGACY_PASSWORD_KEY = "biometric-login";
const LEGACY_EMAIL_KEY = "biometric-login-email";

type DeviceInfo = { id: string; email: string };

const protectedOptions = (prompt: string): SecureStore.SecureStoreOptions => ({
  requireAuthentication: true,
  authenticationPrompt: prompt,
  keychainService: KEYCHAIN_SERVICE,
});

const deleteProtected = (key: string): Promise<void> =>
  SecureStore.deleteItemAsync(key, { keychainService: KEYCHAIN_SERVICE }).catch(
    () => undefined,
  );

const deletePlain = (key: string): Promise<void> =>
  SecureStore.deleteItemAsync(key).catch(() => undefined);

// Результат спроби увійти за відбитком
export type BiometricSignInResult =
  | "ok"
  // Людина закрила вікно відбитка
  | "canceled"
  // Відбитки на телефоні змінилися: ключ більше не прочитати
  | "invalidated"
  // Сервер більше не приймає ключ: змінили пароль або минув строк
  | "revoked"
  | "tooManyRequests"
  | "network"
  | "failed";

// Чи є на телефоні відбиток, яким можна захистити ключ
export function isBiometricAvailable(): boolean {
  try {
    return SecureStore.canUseBiometricAuthentication();
  } catch {
    return false;
  }
}

function readInfo(): DeviceInfo | null {
  try {
    const parsed: unknown = JSON.parse(SecureStore.getItem(INFO_KEY) ?? "null");

    return typeof parsed === "object" &&
      parsed !== null &&
      "id" in parsed &&
      "email" in parsed &&
      typeof parsed.id === "string" &&
      typeof parsed.email === "string"
      ? { id: parsed.id, email: parsed.email }
      : null;
  } catch {
    return null;
  }
}

// Для кого ввімкнено вхід за відбитком; null — не ввімкнено
export const getBiometricEmail = (): string | null => readInfo()?.email ?? null;

// Стерти пароль, збережений старою версією застосунку
export async function removeStoredPassword(): Promise<void> {
  await Promise.all([
    deleteProtected(LEGACY_PASSWORD_KEY),
    deletePlain(LEGACY_EMAIL_KEY),
  ]);
}

const revoke = async (id: string): Promise<void> => {
  await authClient
    .$fetch("/device-login/revoke", { method: "POST", body: { id } })
    .catch(() => undefined);
};

// Увімкнути для того, хто вже увійшов; Android одразу попросить відбиток
export async function enableBiometricLogin(
  email: string,
  prompt: string,
): Promise<boolean> {
  try {
    const { data } = await authClient.$fetch<{ id: string; token: string }>(
      "/device-login/create",
      { method: "POST", body: {} },
    );

    if (!data) {
      return false;
    }

    try {
      await SecureStore.setItemAsync(
        TOKEN_KEY,
        data.token,
        protectedOptions(prompt),
      );
      await SecureStore.setItemAsync(
        INFO_KEY,
        JSON.stringify({ id: data.id, email } satisfies DeviceInfo),
      );

      return true;
    } catch {
      // Відбиток не приклали: ключ, якого немає на телефоні, серверу не потрібен
      await revoke(data.id);

      return false;
    }
  } catch {
    return false;
  }
}

// Відбиток → ключ пристрою → нова сесія. Після успіху useSession оновиться сам
export async function signInWithBiometrics(
  prompt: string,
): Promise<BiometricSignInResult> {
  let token: string | null;

  try {
    token = await SecureStore.getItemAsync(TOKEN_KEY, protectedOptions(prompt));
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    return message.includes("canceled") ? "canceled" : "failed";
  }

  // Сховище повертає null, якщо ключ анульовано новим відбитком
  if (!token) {
    await forgetDevice();

    return "invalidated";
  }

  try {
    const { error } = await authClient.$fetch("/device-login/sign-in", {
      method: "POST",
      body: { token },
    });

    if (!error) {
      return "ok";
    }

    if (error.status === 401) {
      await forgetDevice();

      return "revoked";
    }

    return error.status === 429 ? "tooManyRequests" : "network";
  } catch {
    return "network";
  }
}

const forgetDevice = async (): Promise<void> => {
  await Promise.all([deleteProtected(TOKEN_KEY), deletePlain(INFO_KEY)]);
};

// Вимкнути в профілі: ключ стирається на телефоні й більше не діє на сервері
export async function disableBiometricLogin(): Promise<void> {
  const info = readInfo();

  await forgetDevice();

  if (info) {
    await revoke(info.id);
  }
}
