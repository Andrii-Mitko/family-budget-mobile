import { Pressable, StyleSheet, Text, View } from "react-native";
import { TabIcon } from "@/components/tab-icon";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { formatCurrency } from "@/lib/format";

type ItemRowProps = {
  title: string;
  amount: number;
  onPress: () => void;
  // Стан під назвою: «Сплачено» чи «Ще не сплачено»
  status?: string;
  // Поруч зі станом: дата платежу
  note?: string;
  hasReminder?: boolean;
  // Кругла позначка «Сплачено» ліворуч; без неї — звичайний рядок
  paid?: { isPaid: boolean; label: string; onToggle: () => void };
};

// Рядок постійної статті: назва, дата, сума; тап відкриває редагування
export function ItemRow({
  title,
  amount,
  onPress,
  status,
  note,
  hasReminder = false,
  paid,
}: ItemRowProps) {
  const { t } = useI18n();

  return (
    <View style={styles.row}>
      {paid && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={paid.label}
          accessibilityState={{ checked: paid.isPaid }}
          hitSlop={10}
          onPress={paid.onToggle}
          style={[styles.circle, paid.isPaid && styles.circleOn]}
        >
          {paid.isPaid && <Text style={styles.mark}>✓</Text>}
        </Pressable>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityHint={t.common.opensEditor}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {(status || note) && (
            <View style={styles.noteRow}>
              {status && (
                <Text
                  style={[
                    styles.note,
                    styles.status,
                    paid?.isPaid && styles.noteDone,
                  ]}
                >
                  {status}
                </Text>
              )}
              {(note || hasReminder) && (
                <View style={styles.date}>
                  {note && (
                    <Text
                      style={[styles.note, paid?.isPaid && styles.noteDone]}
                    >
                      {note}
                    </Text>
                  )}
                  {hasReminder && (
                    <View accessible accessibilityLabel={t.budget.reminderOn}>
                      <TabIcon
                        name={{ ios: "bell", android: "notifications" }}
                        color={colors.textSecondary}
                        size={14}
                      />
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </View>
        <Text style={styles.amount}>{formatCurrency(amount)}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  circleOn: {
    borderColor: colors.positive,
    backgroundColor: colors.positive,
  },
  mark: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 18,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 52,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 16,
  },
  // На вузькому екрані дата разом із дзвіночком переходить під стан
  noteRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 10,
  },
  date: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  status: {
    fontWeight: "600",
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  noteDone: {
    color: colors.positive,
  },
  amount: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
  },
});
