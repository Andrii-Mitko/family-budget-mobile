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
          <Stack.Screen name="index" />
          <Stack.Screen
            name="expenses"
            options={{
              headerShown: true,
              title: "Додати витрати",
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.text,
              headerShadowVisible: false,
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
