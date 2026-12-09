import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { colors, radius } from "@/constants/theme";
import { useHome } from "@/hooks/use-home";
import { ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatCurrency, formatDate } from "@/lib/format";

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { data, error, isPending, isRefetching, refetch } = useHome();

  const handleLogout = async () => {
    await authClient.signOut();
    // Дані попереднього акаунта не повинні з'явитися в наступного
    queryClient.clear();
  };

  const isPendingMember =
    error instanceof ApiRequestError && error.code === "pending";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.accent}
          />
        }
      >
        <Text style={styles.greeting}>Привіт, {session?.user.name} 👋</Text>

        {isPending && (
          <ActivityIndicator color={colors.accent} style={styles.loader} />
        )}

        {isPendingMember && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Очікуємо підтвердження</Text>
            <Text style={styles.cardText}>
              Адміністратор сім’ї має підтвердити вашу заявку. Потягніть екран
              вниз, щоб перевірити ще раз.
            </Text>
          </View>
        )}

        {error && !isPendingMember && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Не вдалося завантажити дані</Text>
            <Text style={styles.cardText}>
              Перевірте підключення й потягніть екран вниз.
            </Text>
          </View>
        )}

        {data && (
          <View style={styles.card}>
            <Text style={styles.label}>Ліміт на сьогодні</Text>
            <Text style={styles.amount}>
              {formatCurrency(data.overview.dailyLimit)}
            </Text>
            <Text style={styles.cardText}>
              Залишилось {formatCurrency(data.overview.remaining)} до{" "}
              {formatDate(data.overview.endDate)}
            </Text>
          </View>
        )}

        {data && (
          <Button
            title="Додати витрату"
            onPress={() => router.push("/expenses")}
          />
        )}

        <View style={styles.footer}>
          <Button title="Вийти" variant="secondary" onPress={handleLogout} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    padding: 24,
    gap: 16,
  },
  greeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
  },
  loader: {
    marginTop: 32,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    gap: 8,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  amount: {
    color: colors.text,
    fontSize: 44,
    fontWeight: "700",
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "600",
  },
  cardText: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    marginTop: "auto",
  },
});
