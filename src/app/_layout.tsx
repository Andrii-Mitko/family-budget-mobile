import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { colors } from "@/constants/theme";
import { authClient } from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 401/403 повторювати немає сенсу: сесії немає або заявку ще не прийняли
      retry: (failureCount, error) =>
        !(error instanceof ApiRequestError && error.status < 500) &&
        failureCount < 2,
    },
  },
});

// Форми редагування відкриваються знизу, поверх вкладок
const editorOptions = {
  headerShown: true,
  presentation: "modal",
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerShadowVisible: false,
} as const;

export default function RootLayout() {
  const { data: session, isPending } = authClient.useSession();
  const isSignedIn = Boolean(session);

  // Заставка тримається, поки не стане ясно, чи є збережена сесія
  useEffect(() => {
    if (!isPending) {
      SplashScreen.hideAsync();
    }
  }, [isPending]);

  if (isPending) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Router сам перекидає на дозволений екран, коли сесія з'являється чи зникає */}
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="edit-expense"
            options={{ ...editorOptions, title: "Редагувати витрату" }}
          />
          <Stack.Screen
            name="edit-income"
            options={{ ...editorOptions, title: "Редагувати дохід" }}
          />
          <Stack.Screen
            name="requests"
            options={{ ...editorOptions, title: "Заявки на приєднання" }}
          />
          <Stack.Screen
            name="delete-account"
            options={{ ...editorOptions, title: "Видалення" }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
