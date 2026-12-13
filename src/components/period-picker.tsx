import { Pressable, StyleSheet, Text, View } from "react-native";
import { Chip } from "@/components/chip";
import { DateField } from "@/components/date-field";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { getCurrentMonth, shiftMonth } from "@/lib/format";
import {
  formatMonthsLabel,
  getPeriod,
  isCurrentOrFuture,
  PERIOD_LENGTHS,
  type PeriodState,
} from "@/lib/statistics";

type PeriodPickerProps = {
  value: PeriodState;
  onChange: (value: PeriodState) => void;
};

// Довжина періоду кнопками, стрілками — назад і вперед у часі, або свої дати
export function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  const { t } = useI18n();

  const selectMonths = (months: number) =>
    onChange({
      kind: "months",
      months,
      endMonth: value.kind === "months" ? value.endMonth : getCurrentMonth(),
    });

  const selectCustom = () => {
    if (value.kind === "custom") {
      return;
    }

    onChange({ kind: "custom", ...getPeriod(value) });
  };

  const shift = (direction: -1 | 1) => {
    if (value.kind !== "months") {
      return;
    }

    onChange({
      ...value,
      endMonth: shiftMonth(value.endMonth, direction * value.months),
    });
  };

  const canGoForward =
    value.kind === "months" && !isCurrentOrFuture(value.endMonth);

  return (
    <View style={styles.picker}>
      <View style={styles.chips}>
        {PERIOD_LENGTHS.map((item) => (
          <Chip
            key={item.id}
            label={t.statistics.periods[item.id]}
            selected={value.kind === "months" && value.months === item.months}
            onPress={() => selectMonths(item.months)}
          />
        ))}
        <Chip
          label={t.statistics.periods.custom}
          selected={value.kind === "custom"}
          onPress={selectCustom}
        />
      </View>

      {value.kind === "months" && (
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.statistics.previousPeriod}
            onPress={() => shift(-1)}
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
          >
            <Text style={styles.arrowText}>‹</Text>
          </Pressable>
          <Text style={styles.label}>
            {formatMonthsLabel(value.endMonth, value.months)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.statistics.nextPeriod}
            accessibilityState={{ disabled: !canGoForward }}
            disabled={!canGoForward}
            onPress={() => shift(1)}
            style={({ pressed }) => [
              styles.arrow,
              !canGoForward && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.arrowText}>›</Text>
          </Pressable>
        </View>
      )}

      {value.kind === "custom" && (
        <View style={styles.dates}>
          <DateField
            label={t.statistics.from}
            value={value.from}
            maximumDate={value.to}
            onChange={(from) => onChange({ ...value, from })}
          />
          <DateField
            label={t.statistics.to}
            value={value.to}
            minimumDate={value.from}
            onChange={(to) => onChange({ ...value, to })}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  picker: {
    gap: 12,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: 4,
  },
  arrow: {
    width: 44,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md - 4,
    backgroundColor: colors.surfaceSecondary,
  },
  arrowText: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 26,
  },
  disabled: {
    opacity: 0.3,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  dates: {
    gap: 8,
  },
});
