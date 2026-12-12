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
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import type { SettingsItem } from "@/types/api";

const sum = (items: SettingsItem[]): number =>
  items.reduce((total, item) => total + item.amount, 0);

// Постійні доходи й витрати; доступно лише власнику, як на сайті
export default function BudgetScreen() {
  const { data, error, isPending, isRefetching, refetch } = useSettings();

  const openItem = useOpenBudgetItem();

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

      {data && (
        <>
          <Section
            title="Постійні доходи"
            description={`Разом: ${formatCurrency(sum(data.income))}. Наприклад: зарплата, аванс.`}
          >
            {data.income.map((item) => (
              <ItemRow
                key={item.id}
                title={item.title}
                amount={item.amount}
                onPress={() => openItem("edit", "income", item)}
              />
            ))}
            <Text
              style={styles.link}
              accessibilityRole="button"
              onPress={() => openItem("add", "income")}
            >
              + Додати дохід
            </Text>
          </Section>

          <Section
            title="Постійні витрати"
            description={`Разом: ${formatCurrency(sum(data.fixed))}. Наприклад: квартплата, кредит.`}
          >
            {data.fixed.map((item) => (
              <ItemRow
                key={item.id}
                title={item.title}
                amount={item.amount}
                onPress={() => openItem("edit", "fixed", item)}
              />
            ))}
            <Text
              style={styles.link}
              accessibilityRole="button"
              onPress={() => openItem("add", "fixed")}
            >
              + Додати витрату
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
  link: {
    color: colors.accent,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 6,
  },
});
