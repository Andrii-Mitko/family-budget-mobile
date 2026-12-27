import { StyleSheet, Text, View } from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import type { NewYear } from "@/lib/new-year";

type NewYearCardProps = {
  newYear: NewYear;
};

// Відлік до Нового року, а з 1 січня — привітання, як на головній сайту
export function NewYearCard({ newYear }: NewYearCardProps) {
  const { t } = useI18n();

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

  const { days, hours, minutes } = newYear;
  const units = [
    { id: "days", value: days, label: t.home.newYear.days(days) },
    { id: "hours", value: hours, label: t.home.newYear.hours(hours) },
    { id: "minutes", value: minutes, label: t.home.newYear.minutes(minutes) },
  ];
  const title = t.home.newYear.title(newYear.year);

  return (
    // Читач екрана промовляє відлік одним реченням
    <View
      style={styles.card}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${title}: ${units
        .map(({ value, label }) => `${value} ${label}`)
        .join(", ")}`}
    >
      {icon}
      <Text style={styles.title}>{title}</Text>

      <View style={styles.units}>
        {units.map(({ id, value, label }, index) => (
          <View key={id} style={[styles.unit, index > 0 && styles.divider]}>
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label} numberOfLines={1}>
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
  // Росте майже сам; коли цифри переходять у свій рядок, вони займають його весь
  title: {
    flexGrow: 999,
    flexShrink: 1,
    flexBasis: 76,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  units: {
    flexDirection: "row",
    flexGrow: 1,
  },
  unit: {
    flexGrow: 1,
    minWidth: 56,
    paddingHorizontal: 5,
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
