import { StyleSheet, Text, View } from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";
import { useCurrentSecond } from "@/hooks/use-new-year";
import { useI18n } from "@/i18n";
import { getNewYear } from "@/lib/new-year";

type NewYearCardProps = {
  // На інших вкладках відлік зупиняється, щоб не витрачати батарею
  isActive: boolean;
};

// Відлік до Нового року, а з 1 січня — привітання, як на головній сайту
export function NewYearCard({ isActive }: NewYearCardProps) {
  const { t } = useI18n();
  const newYear = getNewYear(useCurrentSecond(isActive));

  if (!newYear) {
    return null;
  }

  const icon = (
    <TabIcon
      name={{ ios: "snowflake", android: "ac_unit" }}
      color={colors.accent}
      size={22}
    />
  );

  if (newYear.kind === "greeting") {
    return (
      <View style={styles.card}>
        {icon}
        <View style={styles.text}>
          <Text style={styles.greeting}>
            {t.home.newYear.greeting(newYear.year)}
          </Text>
          <Text style={styles.label}>{t.home.newYear.wish}</Text>
        </View>
      </View>
    );
  }

  const { days, hours, minutes, seconds } = newYear;
  const units = [
    { id: "days", value: days, label: t.home.newYear.days(days) },
    { id: "hours", value: hours, label: t.home.newYear.hours(hours) },
    { id: "minutes", value: minutes, label: t.home.newYear.minutes(minutes) },
    { id: "seconds", value: seconds, label: t.home.newYear.seconds(seconds) },
  ];
  const title = t.home.newYear.title(newYear.year);

  return (
    // Читач екрана промовляє відлік одним реченням, без секунд: інакше
    // текст мінявся б швидше, ніж його встигають прочитати
    <View
      style={styles.card}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${title}: ${units
        .slice(0, 3)
        .map(({ value, label }) => `${value} ${label}`)
        .join(", ")}`}
    >
      {icon}
      <Text style={styles.title}>{title}</Text>

      <View style={styles.units}>
        {units.map(({ id, value, label }, index) => (
          <View key={id} style={[styles.unit, index > 0 && styles.divider]}>
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
              {label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 12,
    rowGap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    backgroundImage:
      "radial-gradient(ellipse 70% 140% at 0% 0%, rgba(212, 196, 160, 0.14) 0%, transparent 70%)",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(212, 196, 160, 0.35)",
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  // Завжди окремим рядком і рівними частинами: слова «секунда» й «секунд»
  // різної довжини, а картка не має стрибати щосекунди
  units: {
    flexDirection: "row",
    flexBasis: "100%",
  },
  unit: {
    flex: 1,
    paddingHorizontal: 3,
    alignItems: "center",
  },
  divider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
  },
  value: {
    color: colors.accent,
    fontSize: 22,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  greeting: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: "700",
  },
});
