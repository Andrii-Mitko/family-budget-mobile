import * as Sentry from "@sentry/react-native";

// Адреса проєкту Sentry. Не секретна, але задається в EAS, а не в коді;
// без неї застосунок працює як завжди, просто не надсилає звітів
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

// Лише збої: без записів екрана, швидкодії й персональних даних
export function initSentry(): void {
  if (!dsn || __DEV__) {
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
