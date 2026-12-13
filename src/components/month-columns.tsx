import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";
import { formatMonthShort } from "@/lib/statistics";
import type { StatRow } from "@/types/api";

type MonthColumnsProps = {
  // id рядка — місяць YYYY-MM
  rows: StatRow[];
  color: string;
};

const CHART_HEIGHT = 120;

// Стовпчики по місяцях; натисніть на стовпчик, щоб побачити точну суму
export function MonthColumns({ rows, color }: MonthColumnsProps) {
  const { t } = useI18n();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const max = Math.max(...rows.map((row) => row.amount), 0);
  const average =
    rows.length > 0
      ? rows.reduce((sum, row) => sum + row.amount, 0) / rows.length
      : 0;
  // Без вибору показуємо останній місяць
  const selected =
    rows.find((row) => row.id === selectedId) ?? rows[rows.length - 1];

  return (
    <View style={styles.wrapper}>
      {selected && (
        <View style={styles.header}>
          <Text style={styles.headerLabel}>
            {formatMonthShort(selected.id, true)}
          </Text>
          <Text style={styles.headerAmount}>
            {formatCurrency(selected.amount)}
          </Text>
          {selected.meta && <Text style={styles.meta}>{selected.meta}</Text>}
        </View>
      )}

      <View style={styles.chart}>
        {max > 0 && (
          <View
            style={[styles.average, { bottom: (average / max) * CHART_HEIGHT }]}
          />
        )}
        {rows.map((row) => {
          const isSelected = row.id === selected?.id;

          return (
            <Pressable
              key={row.id}
              accessibilityRole="button"
              accessibilityLabel={`${formatMonthShort(row.id, true)}: ${formatCurrency(row.amount)}`}
              onPress={() => setSelectedId(row.id)}
              style={styles.column}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: max > 0 ? (row.amount / max) * CHART_HEIGHT : 0,
                    backgroundColor: color,
                    opacity: isSelected ? 1 : 0.45,
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.labels}>
        {rows.map((row) => (
          <Text
            key={row.id}
            style={[
              styles.monthLabel,
              row.id === selected?.id && styles.monthLabelSelected,
            ]}
            numberOfLines={1}
          >
            {formatMonthShort(row.id, false)}
          </Text>
        ))}
      </View>

      <Text style={styles.legend}>
        {t.statistics.averageLine(formatCurrency(average))}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  header: {
    gap: 2,
  },
  headerLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  headerAmount: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "700",
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  chart: {
    height: CHART_HEIGHT,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  average: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.textSecondary,
    opacity: 0.6,
    zIndex: 1,
  },
  column: {
    flex: 1,
    height: CHART_HEIGHT,
    justifyContent: "flex-end",
  },
  bar: {
    borderTopLeftRadius: radius.md / 2,
    borderTopRightRadius: radius.md / 2,
    minHeight: 2,
  },
  labels: {
    flexDirection: "row",
    gap: 4,
  },
  monthLabel: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 10,
    textAlign: "center",
  },
  monthLabelSelected: {
    color: colors.text,
    fontWeight: "700",
  },
  legend: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
