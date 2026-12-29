import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { BudgetRowItem } from "@/components/budget-row-item";
import { CarryoverRow } from "@/components/carryover-row";
import { Section } from "@/components/section";
import { colors, screenBackground } from "@/constants/theme";
import { useIncome } from "@/hooks/use-income";
import { useOpenBudgetItem } from "@/hooks/use-open-budget-item";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { isCarryover } from "@/lib/carryover";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";

const sum = (items: { amount: number }[]): number =>
  items.reduce((total, item) => total + item.amount, 0);

// Постійні доходи й витрати; доступно лише власнику, як на сайті
export default function BudgetScreen() {
  const { t } = useI18n();

  const { data, error, isPending, isRefetching, refetch } = useSettings();
  const income = useIncome();

  const openItem = useOpenBudgetItem();

  // «Залишок з листопада»: рахує сервер, щомісяця він замінюється новим
  const carryovers = (income.data?.entries ?? []).filter(isCarryover);

  const refetchAll = () => {
    void refetch();
    void income.refetch();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetchAll}
          tintColor={colors.accent}
        />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {data && (
        <>
          <Section
            title={t.budget.income}
            description={t.budget.incomeHint(
              formatCurrency(sum([...data.income, ...carryovers])),
            )}
          >
            {data.income.map((item) => (
              <BudgetRowItem
                key={item.id}
                item={item}
                type="income"
                onPress={() => openItem("edit", "income", item)}
              />
            ))}
            {carryovers.map((entry) => (
              <CarryoverRow key={entry.id} entry={entry} hasIcon />
            ))}
            <Text
              style={styles.link}
              accessibilityRole="button"
              onPress={() => openItem("add", "income")}
            >
              {t.budget.addIncome}
            </Text>
          </Section>

          <Section
            title={t.budget.fixed}
            description={t.budget.fixedHint(formatCurrency(sum(data.fixed)))}
          >
            {data.fixed.map((item) => (
              <BudgetRowItem
                key={item.id}
                item={item}
                type="fixed"
                onPress={() => openItem("edit", "fixed", item)}
              />
            ))}
            <Text
              style={styles.link}
              accessibilityRole="button"
              onPress={() => openItem("add", "fixed")}
            >
              {t.budget.addFixed}
            </Text>
          </Section>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  link: {
    color: colors.accent,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 6,
  },
});
