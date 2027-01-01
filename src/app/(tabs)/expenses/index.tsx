import { router } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ExpenseRow } from "@/components/expense-row";
import { GroupGrid } from "@/components/group-grid";
import { colors, screenBackground } from "@/constants/theme";
import { useConfirmDeleteExpense } from "@/hooks/use-confirm-delete-expense";
import { useTodayExpenses } from "@/hooks/use-expenses";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { getErrorMessage } from "@/lib/errors";
import { getVisibleGroups, withSectionColors } from "@/lib/expense-groups";
import { formatCurrency } from "@/lib/format";
import { useI18n } from "@/i18n";
import type { PickerGroup } from "@/types/api";

const NO_USES: Record<string, number> = {};

// Перший крок: розділи плиткою з найчастішими категоріями, під ними сьогоднішні витрати
export default function ExpenseGroupsScreen() {
  const { t } = useI18n();

  const { data, error, isPending, refetch } = useTodayExpenses();
  const pullRefresh = usePullRefresh(refetch);
  const confirmDelete = useConfirmDeleteExpense();
  const { openExpense } = useOpenEditor();

  const groups = data ? getVisibleGroups(withSectionColors(data.groups)) : [];
  const uses = data?.categoryUses ?? NO_USES;

  const openGroup = (group: PickerGroup) => {
    const [onlyCategory] = group.categories;

    // Розділ з однією категорією: одразу до суми
    if (group.categories.length === 1 && onlyCategory) {
      router.push({
        pathname: "/expenses/add",
        params: { categoryId: onlyCategory.id },
      });
      return;
    }

    router.push({
      pathname: "/expenses/[groupId]",
      params: { groupId: group.id },
    });
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl {...pullRefresh} tintColor={colors.accent} />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && (
        <Text style={styles.error}>
          {t.common.pullToRetry(getErrorMessage(error))}
        </Text>
      )}

      {data && (
        <>
          {groups.length === 0 ? (
            <Text style={styles.empty}>{t.expenses.noCategories}</Text>
          ) : (
            <GroupGrid groups={groups} uses={uses} onSelect={openGroup} />
          )}

          <View style={styles.today}>
            <View style={styles.todayHeader}>
              <Text style={styles.todayTitle}>{t.expenses.today}</Text>
              <Text style={styles.todayTotal}>
                {t.common.total(formatCurrency(data.dayTotal))}
              </Text>
            </View>

            {data.expenses.length === 0 ? (
              <Text style={styles.empty}>{t.expenses.empty}</Text>
            ) : (
              data.expenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  onPress={
                    expense.canEdit ? () => openExpense(expense) : undefined
                  }
                  onDelete={
                    expense.canDelete ? () => confirmDelete(expense) : undefined
                  }
                />
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 24,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  today: {
    gap: 4,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  todayTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  todayTotal: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
});
