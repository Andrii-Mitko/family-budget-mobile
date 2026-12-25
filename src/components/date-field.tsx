import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatDayLabel, fromIsoDate, toIsoDate } from "@/lib/format";

type DateFieldProps = {
  // YYYY-MM-DD
  value: string;
  onChange: (value: string) => void;
  // Підпис ліворуч, за замовчуванням "Дата" поточною мовою
  label?: string;
  // Межі вибору, YYYY-MM-DD
  minimumDate?: string;
  maximumDate?: string;
  // Як показати дату; за замовчуванням "понеділок, 7 грудня"
  formatValue?: (isoDate: string) => string;
  error?: string;
};

// Поле дати: на Android системний діалог, на iPhone календар під полем
export function DateField({
  value,
  onChange,
  label,
  minimumDate,
  maximumDate,
  formatValue = formatDayLabel,
  error,
}: DateFieldProps) {
  const { t } = useI18n();
  const fieldLabel = label ?? t.common.date;

  const [isIosPickerOpen, setIsIosPickerOpen] = useState(false);

  const limits = {
    minimumDate: minimumDate ? fromIsoDate(minimumDate) : undefined,
    maximumDate: maximumDate ? fromIsoDate(maximumDate) : undefined,
  };

  const handlePick = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === "set" && date) {
      onChange(toIsoDate(date));
    }
  };

  const handlePress = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: fromIsoDate(value),
        mode: "date",
        onChange: handlePick,
        ...limits,
      });
      return;
    }

    setIsIosPickerOpen((isOpen) => !isOpen);
  };

  return (
    <View style={styles.field}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${fieldLabel}: ${formatValue(value)}. ${t.common.change}`}
        onPress={handlePress}
        style={[styles.button, error && styles.buttonError]}
      >
        <Text style={styles.label}>{fieldLabel}</Text>
        <Text
          style={[
            styles.value,
            formatValue === formatDayLabel && styles.capitalized,
          ]}
          numberOfLines={1}
        >
          {formatValue(value)}
        </Text>
      </Pressable>

      {Platform.OS === "ios" && isIosPickerOpen && (
        <DateTimePicker
          value={fromIsoDate(value)}
          mode="date"
          display="inline"
          themeVariant="dark"
          accentColor={colors.accent}
          onChange={handlePick}
          {...limits}
        />
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 4,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonError: {
    borderColor: colors.danger,
  },
  label: {
    color: colors.textMuted,
    fontSize: 15,
  },
  value: {
    color: colors.text,
    fontSize: 16,
    flexShrink: 1,
  },
  capitalized: {
    textTransform: "capitalize",
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
});
