import {
  focusManager,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { ReminderSync } from "@/components/reminder-sync";
import { StatusScreen } from "@/components/status-screen";
import { colors, screenBackground } from "@/constants/theme";
import { getMessages, I18nProvider, useI18n } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import { ApiRequestError, ApiResponseError } from "@/lib/api";
import { removeStoredPassword } from "@/lib/biometric-login";
import { clearReminders } from "@/lib/reminders";
import { initSentry, reportError } from "@/lib/sentry";

initSentry();
SplashScreen.preventAutoHideAsync();
void removeStoredPassword();

// Застосунок знову на екрані: TanStack Query оновлює дані всіх відкритих екранів
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) =>
    setFocused(state === "active"),
  );

  return () => subscription.remove();
});

// 401/403: сесії немає або заявку ще не прийняли. Незнайома форма відповіді теж
// не зміниться від повтору
const isPermanentError = (error: Error): boolean =>
  error instanceof ApiResponseError ||
  (error instanceof ApiRequestError && error.status < 500);

const RETRY_AFTER_ERROR_MS = 5_000;

const queryClient = new QueryClient({
  // Екран покаже повідомлення, а ми дізнаємося, яке саме поле розійшлося
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiResponseError) {
        reportError(error);
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        !isPermanentError(error) && failureCount < 2,
      // Телефон після розблокування буває ще без мережі. Поки на екрані старі
      // дані й помилка, пробуємо знову самі, без жесту
      refetchInterval: ({ state }) =>
        state.data !== undefined &&
        state.error &&
        !isPermanentError(state.error)
          ? RETRY_AFTER_ERROR_MS
          : false,
    },
  },
});

// Звичайні екрани з шапкою: Профіль, Налаштування, Постійні
const screenOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerShadowVisible: false,
} as const;

// Форми редагування відкриваються знизу, поверх вкладок
const editorOptions = {
  headerShown: true,
  presentation: "modal",
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerShadowVisible: false,
} as const;

// Падіння будь-якого екрана. Провайдерів тут немає, тому тексти через getMessages
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const t = getMessages().errorScreen;

  // Збої, які показує цей екран, самі до Sentry не потрапляють
  useEffect(() => {
    reportError(error);
  }, [error]);

  // Якщо збій стався ще під заставкою, без цього вона лишилася б назавжди
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <StatusScreen
        icon={{ ios: "exclamationmark.triangle", android: "warning" }}
        title={t.title}
        text={t.text}
        actionTitle={t.retry}
        onAction={() => void retry()}
      />
    </>
  );
}

// Мова потрібна вже в заголовках екранів, тому провайдери стоять вище навігатора
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <RootNavigator />
      </I18nProvider>
    </QueryClientProvider>
  );
}

function RootNavigator() {
  const { t } = useI18n();
  const { data: session, isPending } = authClient.useSession();
  const isSignedIn = Boolean(session);

  // Заставка тримається, поки не стане ясно, чи є збережена сесія
  useEffect(() => {
    if (!isPending) {
      SplashScreen.hideAsync();
    }
  }, [isPending]);

  // Після виходу нагадування про платежі більше не приходять
  useEffect(() => {
    if (!isPending && !isSignedIn) {
      void clearReminders();
    }
  }, [isPending, isSignedIn]);

  if (isPending) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />
      {isSignedIn && <ReminderSync />}
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: screenBackground,
        }}
      >
        {/* Router сам перекидає на дозволений екран, коли сесія з'являється чи зникає */}
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="edit-expense"
            options={{ ...editorOptions, title: t.screens.editExpense }}
          />
          <Stack.Screen
            name="edit-income"
            options={{ ...editorOptions, title: t.screens.editIncome }}
          />
          <Stack.Screen
            name="requests"
            options={{ ...editorOptions, title: t.screens.requests }}
          />
          <Stack.Screen
            name="delete-account"
            options={{ ...editorOptions, title: t.screens.deleteAccount }}
          />
          <Stack.Screen
            name="profile"
            options={{ ...screenOptions, title: t.screens.profile }}
          />
          <Stack.Screen
            name="settings"
            options={{ ...screenOptions, title: t.screens.settings }}
          />
          <Stack.Screen
            name="budget"
            options={{ ...screenOptions, title: t.screens.budget }}
          />
          <Stack.Screen
            name="statistics"
            options={{ ...screenOptions, title: t.screens.statistics }}
          />
          <Stack.Screen
            name="categories"
            options={{ ...screenOptions, title: t.screens.categories }}
          />
          <Stack.Screen
            name="previous-month"
            options={{ ...screenOptions, title: t.screens.previousMonth }}
          />
          <Stack.Screen
            name="guide"
            options={{ ...screenOptions, title: t.screens.guide }}
          />
          <Stack.Screen name="budget-item" options={editorOptions} />
          <Stack.Screen name="group-form" options={editorOptions} />
          <Stack.Screen name="category-form" options={editorOptions} />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
