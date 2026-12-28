import { useIsFocused, useRouter } from "expo-router";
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
import { NewYearCard } from "@/components/new-year-card";
import { Snowfall } from "@/components/snowfall";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useCurrentMinute } from "@/hooks/use-current-minute";
import { useHome } from "@/hooks/use-home";
import { useHomeView } from "@/hooks/use-home-view";
import { useMe } from "@/hooks/use-profile";
import { ApiRequestError, ApiResponseError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency, formatDate } from "@/lib/format";
import { getNewYear } from "@/lib/new-year";
import { useI18n } from "@/i18n";

export default function HomeScreen() {
  const { t } = useI18n();

  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { data, error, isPending, isRefetching, refetch } = useHome();
  // Ім'я в сім'ї й аватар; pending-учасник їх теж бачить
  const { data: me } = useMe();
  // Великими цифрами: ліміт на сьогодні або залишок до кінця місяця
  const { view, toggle: toggleView } = useHomeView();
  const isLimitView = view === "limit";

  // Грудень — відлік, 1–7 січня — привітання; решту року null
  const newYear = getNewYear(useCurrentMinute());
  // На інших вкладках сніг зупиняється, щоб не витрачати батарею
  const isFocused = useIsFocused();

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
            {t.home.greeting(me?.displayName ?? session?.user.name ?? "")}
          </Text>
        </View>

        {newYear && <NewYearCard newYear={newYear} />}

        {isPending && (
          <ActivityIndicator color={colors.accent} style={styles.loader} />
        )}

        {isPendingMember && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t.home.pendingTitle}</Text>
            <Text style={styles.cardText}>{t.home.pendingText}</Text>
          </View>
        )}

        {error && !isPendingMember && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t.home.loadFailedTitle}</Text>
            <Text style={styles.cardText}>
              {error instanceof ApiResponseError
                ? getErrorMessage(error)
                : t.home.loadFailedText}
            </Text>
          </View>
        )}

        {data && (
          <Pressable
            accessibilityRole="button"
            accessibilityHint={t.home.switchHint}
            onPress={toggleView}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardTop}>
              <Text style={styles.label}>
                {isLimitView
                  ? t.home.dailyLimit
                  : t.home.remainingUntil(formatDate(data.overview.endDate))}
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
                ? t.home.remainingText(
                    formatCurrency(data.overview.remaining),
                    formatDate(data.overview.endDate),
                  )
                : t.home.limitText(formatCurrency(data.overview.dailyLimit))}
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
              {t.home.newRequests(data.pendingCount)}
            </Text>
            <Text style={styles.cardText}>{t.home.tapToView}</Text>
          </Pressable>
        )}

        {data && (
          <View style={styles.actions}>
            <ActionRow
              title={t.home.addExpense}
              description={t.home.addExpenseHint}
              icon={{ ios: "cart.fill", android: "shopping_cart" }}
              tint={colors.accent}
              onPress={() => router.push("/expenses")}
            />
            <ActionRow
              title={t.home.addIncome}
              description={t.home.addIncomeHint}
              icon={{ ios: "banknote.fill", android: "payments" }}
              tint={colors.positive}
              onPress={() => router.push("/income")}
            />
            <ActionRow
              title={t.home.statistics}
              description={t.home.statisticsHint}
              icon={{ ios: "chart.bar.fill", android: "bar_chart" }}
              tint={colors.info}
              onPress={() => router.push("/statistics")}
            />
          </View>
        )}
      </ScrollView>

      {newYear && isFocused && <Snowfall />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    ...screenBackground,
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
