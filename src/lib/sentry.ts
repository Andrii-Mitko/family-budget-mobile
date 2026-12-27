import * as Sentry from "@sentry/react-native";

// Адреса проєкту Sentry. Не секретна, але задається в EAS, а не в коді;
// без неї застосунок працює як завжди, просто не надсилає звітів
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

const isEnabled = Boolean(dsn) && !__DEV__;

// Лише збої: без записів екрана, швидкодії й персональних даних
export function initSentry(): void {
  if (!isEnabled) {
    return;
  }

  Sentry.init({
    dsn,
    sendDefaultPii: false,
    // Тіл запитів Sentry не збирає, а натискання й консоль нам не потрібні:
    // у підписах кнопок бувають назви й суми
    beforeBreadcrumb: (breadcrumb) =>
      breadcrumb.category === "touch" || breadcrumb.category === "console"
        ? null
        : breadcrumb,
  });
}

export const reportError = (error: unknown): void => {
  Sentry.captureException(error);
};

// Перевірка, що звіти доходять; false — їх вимкнено. Без інтернету телефон
// збереже звіт і надішле його пізніше
export async function sendTestReport(): Promise<boolean> {
  if (!isEnabled) {
    return false;
  }

  reportError(new Error("Перевірка звітів про збої"));

  return Sentry.flush();
}
