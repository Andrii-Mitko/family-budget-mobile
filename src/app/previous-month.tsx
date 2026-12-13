import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { ItemRow } from "@/components/item-row";
import { Section } from "@/components/section";
import { colors } from "@/constants/theme";
import { useOpenBudgetItem } from "@/hooks/use-open-budget-item";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatMonth } from "@/lib/format";

// Постійні статті минулого місяця; змінює лише власник, як на сайті
export default function PreviousMonthScreen() {
  const { t } = useI18n();

  const { data, error, isPending, isRefetching, refetch } = useSettings();
  const openItem = useOpenBudgetItem();

  const previous = data?.previous;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.accent}
        />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {data && !previous && (
        <Text style={styles.empty}>{t.previousMonth.notClosed}</Text>
      )}

      {previous && (
        <>
          <Text style={styles.hint}>
            {t.previousMonth.hint(formatMonth(previous.startDate))}
          </Text>

          <Section title={t.previousMonth.income}>
            {previous.income.length === 0 && (
              <Text style={styles.emptyRow}>{t.common.none}</Text>
            )}
            {previous.income.map((item) => (
              <ItemRow
                key={item.id}
                title={item.title}
                amount={item.amount}
                onPress={() => openItem("previous", "income", item)}
              />
            ))}
          </Section>

          <Section title={t.previousMonth.fixed}>
            {previous.fixed.length === 0 && (
              <Text style={styles.emptyRow}>{t.common.none}</Text>
            )}
            {previous.fixed.map((item) => (
              <ItemRow
                key={item.id}
                title={item.title}
                amount={item.amount}
                onPress={() => openItem("previous", "fixed", item)}
              />
            ))}
          </Section>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
  emptyRow: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
