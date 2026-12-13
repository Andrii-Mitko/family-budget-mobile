import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { TabIcon } from "@/components/tab-icon";
import { ActionRow } from "@/components/action-row";
import { colors, radius } from "@/constants/theme";
import { useHome } from "@/hooks/use-home";
import { useHomeView } from "@/hooks/use-home-view";
import { useMe } from "@/hooks/use-profile";
import { ApiRequestError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatCurrency, formatDate } from "@/lib/format";

export default function HomeScreen() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { data, error, isPending, isRefetching, refetch } = useHome();
  // Ім'я в сім'ї й аватар; pending-учасник їх теж бачить
  const { data: me } = useMe();
  // Великими цифрами: ліміт на сьогодні або залишок до кінця місяця
  const { view, toggle: toggleView } = useHomeView();
  const isLimitView = view === "limit";

  const isPendingMember =
    error instanceof ApiRequestError && error.code === "pending";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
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
        <View style={styles.greetingRow}>
          <Avatar
            name={me?.displayName ?? session?.user.name ?? ""}
            avatar={me?.avatar}
            size={44}
          />
          <Text style={styles.greeting}>
            Привіт, {me?.displayName ?? session?.user.name} 👋
          </Text>
        </View>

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
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Перемикає ліміт на сьогодні й залишок до кінця місяця"
            onPress={toggleView}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardTop}>
              <Text style={styles.label}>
                {isLimitView
                  ? "Ліміт на сьогодні"
                  : `Залишилось до ${formatDate(data.overview.endDate)}`}
              </Text>
              <View style={styles.switch}>
                <TabIcon
                  name={{
                    ios: "arrow.left.arrow.right",
                    android: "swap_horiz",
                  }}
                  color={colors.text}
                  size={18}
                />
              </View>
            </View>
            <Text style={styles.amount}>
              {formatCurrency(
                isLimitView
                  ? data.overview.dailyLimit
                  : data.overview.remaining,
              )}
            </Text>
            <Text style={styles.cardText}>
              {isLimitView
                ? `Залишилось ${formatCurrency(data.overview.remaining)} до ${formatDate(data.overview.endDate)}`
                : `Ліміт на сьогодні: ${formatCurrency(data.overview.dailyLimit)}`}
            </Text>
          </Pressable>
        )}

        {data && data.pendingCount > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/requests")}
            style={({ pressed }) => [
              styles.card,
              styles.requests,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.cardTitle}>
              Нові заявки на приєднання: {data.pendingCount}
            </Text>
            <Text style={styles.cardText}>Натисніть, щоб переглянути</Text>
          </Pressable>
        )}

        {data && (
          <View style={styles.actions}>
            <ActionRow
              title="Додати витрату"
              description="Сума, категорія — кілька секунд"
              icon={{ ios: "cart.fill", android: "shopping_cart" }}
              tint={colors.accent}
              onPress={() => router.push("/expenses")}
            />
            <ActionRow
              title="Додати дохід"
              description="Підробіток, премія, подарунок"
              icon={{ ios: "banknote.fill", android: "payments" }}
              tint={colors.positive}
              onPress={() => router.push("/income")}
            />
            <ActionRow
              title="Статистика"
              description="Куди йдуть гроші за місяць, пів року, рік"
              icon={{ ios: "chart.bar.fill", android: "bar_chart" }}
              tint={colors.info}
              onPress={() => router.push("/statistics")}
            />
          </View>
        )}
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
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  greeting: {
    flexShrink: 1,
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
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    flexShrink: 1,
    color: colors.textSecondary,
    fontSize: 15,
  },
  switch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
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
  actions: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  requests: {
    borderColor: colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  cardText: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
});
