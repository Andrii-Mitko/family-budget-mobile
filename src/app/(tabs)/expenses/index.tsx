import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ExpenseRow } from "@/components/expense-row";
import { colors, radius } from "@/constants/theme";
import { useConfirmDeleteExpense } from "@/hooks/use-confirm-delete-expense";
import { useTodayExpenses } from "@/hooks/use-expenses";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { getErrorMessage } from "@/lib/errors";
import { getVisibleGroups, toRows } from "@/lib/expense-groups";
import { formatCurrency } from "@/lib/format";
import { getStatColor } from "@/lib/statistics";
import { useI18n } from "@/i18n";
import type { PickerGroup } from "@/types/api";

// Перший крок: розділи плиткою, під ними сьогоднішні витрати
export default function ExpenseGroupsScreen() {
  const { t } = useI18n();

  const { data, error, isPending, isRefetching, refetch } = useTodayExpenses();
  const confirmDelete = useConfirmDeleteExpense();
  const { openExpense } = useOpenEditor();

  const groups = data ? getVisibleGroups(data.groups) : [];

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
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.accent}
        />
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
            <View style={styles.grid}>
              {toRows(groups, 2).map((row, rowIndex) => (
                <View key={rowIndex} style={styles.row}>
                  {row.map((group, cellIndex) => {
                    if (!group) {
                      return (
                        <View key={`empty-${cellIndex}`} style={styles.cell} />
                      );
                    }

                    // Той самий порядок кольорів, що в статистиці
                    const color = getStatColor(rowIndex * 2 + cellIndex);

                    return (
                      <Pressable
                        key={group.id}
                        accessibilityRole="button"
                        onPress={() => openGroup(group)}
                        style={({ pressed }) => [
                          styles.cell,
                          styles.tile,
                          pressed && styles.pressed,
                        ]}
                      >
                        <View
                          style={[
                            styles.icon,
                            { backgroundColor: `${color}26` },
                          ]}
                        >
                          <Text style={styles.iconText}>
                            {group.icon ?? "📁"}
                          </Text>
                        </View>
                        <Text style={styles.tileText} numberOfLines={2}>
                          {group.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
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
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 24,
  },
  grid: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  tile: {
    minHeight: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 22,
  },
  tileText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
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
