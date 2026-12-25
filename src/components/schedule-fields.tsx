import { Alert, Linking, StyleSheet, Switch, Text, View } from "react-native";
import { CheckRow } from "@/components/check-row";
import { DateField } from "@/components/date-field";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { getItemDate, getLastDay } from "@/lib/budget-schedule";
import { formatLongDate, getCurrentMonth, getTodayIso } from "@/lib/format";
import { requestReminderPermission } from "@/lib/reminders";
import type { BudgetItemType, BudgetRow } from "@/types/api";

export type Schedule = Pick<BudgetRow, "day" | "remindApp" | "remindEmail">;

type ScheduleFieldsProps = {
  type: BudgetItemType;
  value: Schedule;
  onChange: (value: Schedule) => void;
  error?: string;
};

const toDay = (isoDate: string): number => Number(isoDate.slice(8));

// Дата й нагадування статті, як на сайті. Календар показує лише поточний
// місяць, тож змінити можна тільки число
export function ScheduleFields({
  type,
  value,
  onChange,
  error,
}: ScheduleFieldsProps) {
  const { t } = useI18n();
  const month = getCurrentMonth();
  const { day, remindApp, remindEmail } = value;

  // Дозвіл питаємо одразу: тоді зрозуміло, навіщо він. Після відмови
  // дзвінок усе одно вмикається — дозвіл можна дати пізніше
  const toggleApp = () => {
    onChange({ ...value, remindApp: !remindApp });

    if (!remindApp) {
      void requestReminderPermission().then((isAllowed) => {
        if (!isAllowed) {
          Alert.alert(t.schedule.deniedTitle, t.schedule.deniedText, [
            { text: t.common.cancel, style: "cancel" },
            {
              text: t.schedule.openSettings,
              onPress: () => void Linking.openSettings(),
            },
          ]);
        }
      });
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.label}>{t.common.date}</Text>
        <Switch
          value={day !== null}
          onValueChange={(isOn) =>
            onChange(
              isOn
                ? { ...value, day: toDay(getTodayIso()) }
                : { day: null, remindApp: false, remindEmail: false },
            )
          }
          accessibilityLabel={t.common.date}
          trackColor={{ true: colors.accent, false: colors.surfaceSecondary }}
          thumbColor={day !== null ? colors.background : colors.textSecondary}
        />
      </View>

      {day !== null && (
        <>
          <DateField
            label={t.schedule.day}
            value={getItemDate(day, month)}
            formatValue={formatLongDate}
            onChange={(date) => onChange({ ...value, day: toDay(date) })}
            minimumDate={`${month}-01`}
            maximumDate={getItemDate(getLastDay(month), month)}
            error={error}
          />

          <View style={styles.remind}>
            <View style={styles.remindTitle}>
              <TabIcon
                name={{ ios: "bell", android: "notifications" }}
                color={
                  remindApp || remindEmail ? colors.accent : colors.textMuted
                }
                size={18}
              />
              <Text style={styles.label}>{t.schedule.remindTitle}</Text>
            </View>
            <CheckRow
              label={t.schedule.remindApp}
              state={remindApp ? "all" : "none"}
              onToggle={toggleApp}
            />
            <CheckRow
              label={t.schedule.remindEmail}
              state={remindEmail ? "all" : "none"}
              onToggle={() => onChange({ ...value, remindEmail: !remindEmail })}
            />
          </View>

          <Text style={styles.hint}>
            {t.schedule.hint(t.budget.paid[type])}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 32,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  remind: {
    gap: 2,
  },
  remindTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 4,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
