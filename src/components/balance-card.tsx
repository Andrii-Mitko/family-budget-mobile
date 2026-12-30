import { Pressable, StyleSheet, Text, View } from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";
import { useHomeView } from "@/hooks/use-home-view";
import { useI18n } from "@/i18n";
import { formatCurrency, formatDate } from "@/lib/format";
import { getNormColor } from "@/lib/norm-color";
import type { HomeResponse } from "@/types/api";

type BalanceCardProps = {
  overview: HomeResponse["overview"];
};

// Великими цифрами: скільки ще можна сьогодні або залишок до кінця місяця
export function BalanceCard({ overview }: BalanceCardProps) {
  const { t } = useI18n();
  const { view, toggle } = useHomeView();
  const isTodayView = view === "limit";

  const { remaining, spentToday, dailyNorm, leftToday, tomorrowNorm } =
    overview;
  const date = formatDate(overview.endDate);

  // Гроші на місяць закінчились: ділити на дні вже нічого
  const isOverspent = Math.round(remaining) < 0;
  const progress = dailyNorm > 0 ? spentToday / dailyNorm : 0;
  const todayLabel = isOverspent ? t.home.overspent : t.home.leftToday;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t.home.switchHint}
      onPress={toggle}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <Text style={styles.label}>
          {isTodayView ? todayLabel : t.home.remainingUntil(date)}
        </Text>
        <View style={styles.switch}>
          <TabIcon
            name={{ ios: "arrow.left.arrow.right", android: "swap_horiz" }}
            color={colors.text}
            size={18}
          />
        </View>
      </View>

      <Text style={[styles.amount, isOverspent && styles.negative]}>
        {formatCurrency(isTodayView && !isOverspent ? leftToday : remaining)}
      </Text>

      {isTodayView && !isOverspent ? (
        <>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.min(progress, 1) * 100}%`,
                  backgroundColor: getNormColor(spentToday, dailyNorm),
                },
              ]}
            />
          </View>
          <View>
            <Text style={styles.text}>
              {t.home.norm(formatCurrency(dailyNorm))}
            </Text>
            <Text style={styles.text}>
              {t.home.spent(formatCurrency(spentToday))}
            </Text>
          </View>
        </>
      ) : (
        <Text style={styles.text}>
          {isOverspent
            ? t.home.spentToday(formatCurrency(spentToday))
            : t.home.leftTodayText(formatCurrency(leftToday))}
        </Text>
      )}

      {isTodayView && tomorrowNorm !== null && (
        <Text style={styles.note}>
          {t.home.tomorrowNorm(formatCurrency(tomorrowNorm))}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    gap: 8,
  },
  pressed: {
    opacity: 0.7,
  },
  top: {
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
  negative: {
    color: colors.danger,
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: colors.surfaceSecondary,
  },
  fill: {
    height: "100%",
    borderRadius: 4,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  note: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
  },
});
