import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BreakdownList,
  type BreakdownRow,
  type ChangeTone,
} from "@/components/breakdown-list";
import { Chip } from "@/components/chip";
import { ExpenseFilterSheet } from "@/components/expense-filter-sheet";
import { IncomeFilterSheet } from "@/components/income-filter-sheet";
import { MonthColumns } from "@/components/month-columns";
import { PeriodPicker } from "@/components/period-picker";
import { Section } from "@/components/section";
import { ShareBar } from "@/components/share-bar";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius, screenBackground } from "@/constants/theme";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { useStatistics } from "@/hooks/use-statistics";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  buildStatisticsPath,
  describeExpenseFilter,
  EMPTY_EXPENSE_FILTER,
  FIXED_COLOR,
  getChangePercent,
  getDefaultPeriodState,
  getPeriod,
  getSectionColors,
  getStatColor,
  isExpenseFilterEmpty,
  OTHER_COLOR,
  removeExpenseTag,
  type ExpenseFilter,
  type PeriodState,
} from "@/lib/statistics";
import type {
  ExpenseStatistics,
  IncomeStatistics,
  StatisticsItemOption,
} from "@/types/api";

type Zone = "expenses" | "income";

const FIXED_GROUP_ID = "fixed";

// Розділи з кольорами й категоріями всередині; витрати без категорії окремим рядком.
// Колір розділу сталий — той самий, що на плитках «Додати витрату»
function buildExpenseRows(
  expenses: ExpenseStatistics,
  uncategorizedLabel: string,
): BreakdownRow[] {
  const colors = getSectionColors(expenses.groupOptions);

  const rows: BreakdownRow[] = expenses.groups.map((group) => ({
    id: group.id,
    label: group.label,
    amount: group.amount,
    color:
      group.id === FIXED_GROUP_ID
        ? FIXED_COLOR
        : (colors[group.id] ?? OTHER_COLOR),
    children: expenses.categories.filter(
      (category) => category.meta === group.label,
    ),
  }));

  const uncategorized = expenses.categories.filter(
    (category) => !category.meta,
  );
  const uncategorizedTotal = uncategorized.reduce(
    (sum, row) => sum + row.amount,
    0,
  );

  if (uncategorizedTotal > 0) {
    rows.push({
      id: "uncategorized",
      label: uncategorizedLabel,
      amount: uncategorizedTotal,
      color: OTHER_COLOR,
    });
  }

  return rows;
}

const buildIncomeRows = (income: IncomeStatistics): BreakdownRow[] =>
  income.items.map((item, index) => ({
    id: item.id,
    label: item.label,
    amount: item.amount,
    color: getStatColor(index),
  }));

// Постійні й разові доходи можуть мати однакову назву, але різні id
const uniqueOptions = (
  options: StatisticsItemOption[],
  exclude: StatisticsItemOption[],
): StatisticsItemOption[] =>
  options.filter((option) => !exclude.some((item) => item.id === option.id));

export default function StatisticsScreen() {
  const { t } = useI18n();

  const [zone, setZone] = useState<Zone>("expenses");
  const [periodState, setPeriodState] = useState<PeriodState>(
    getDefaultPeriodState,
  );
  const [expenseFilter, setExpenseFilter] =
    useState<ExpenseFilter>(EMPTY_EXPENSE_FILTER);
  const [incomeIds, setIncomeIds] = useState<string[]>([]);
  const [openSheet, setOpenSheet] = useState<Zone | null>(null);

  const path = buildStatisticsPath(
    getPeriod(periodState),
    expenseFilter,
    incomeIds,
  );
  const { data, error, isPending, isPlaceholderData, refetch } =
    useStatistics(path);
  const pullRefresh = usePullRefresh(refetch);

  const isExpenses = zone === "expenses";
  const stats = data ? (isExpenses ? data.expenses : data.income) : undefined;
  const color = isExpenses ? colors.accent : colors.positive;

  const incomeOptions = data
    ? [
        ...data.income.options,
        ...uniqueOptions(data.income.monthOptions, data.income.options),
      ]
    : [];

  const expenseTags = data
    ? describeExpenseFilter(
        expenseFilter,
        data.expenses.groupOptions,
        data.expenses.fixedOptions,
      )
    : [];
  const incomeTags = incomeOptions.filter((option) =>
    incomeIds.includes(option.id),
  );
  const filterCount = isExpenses ? expenseTags.length : incomeTags.length;
  const hasNoFilters =
    isExpenseFilterEmpty(expenseFilter) && incomeIds.length === 0;

  const comparison = stats?.comparison ?? null;
  // Більше витрат — погано, більше доходів — добре
  const toneOf = (percent: number): ChangeTone =>
    percent === 0 ? "neutral" : percent > 0 === isExpenses ? "bad" : "good";
  const formatChange = (percent: number) =>
    percent === 0
      ? t.statistics.compare.same
      : percent > 0
        ? t.statistics.compare.up(percent)
        : t.statistics.compare.down(Math.abs(percent));

  const rows = (
    data
      ? isExpenses
        ? buildExpenseRows(data.expenses, t.statistics.uncategorized)
        : buildIncomeRows(data.income)
      : []
  ).map((row): BreakdownRow => {
    if (!comparison) {
      return row;
    }

    const percent = getChangePercent(row.amount, comparison.rows[row.id] ?? 0);

    // Раніше такого не було — «нове»; без змін — нічого не показуємо
    if (percent === null) {
      return {
        ...row,
        change: { text: t.statistics.compare.rowNew, tone: "neutral" },
      };
    }

    return percent === 0
      ? row
      : {
          ...row,
          change: { text: formatChange(percent), tone: toneOf(percent) },
        };
  });

  const totalChange =
    stats && comparison
      ? getChangePercent(stats.total, comparison.total)
      : null;

  const balance = data ? data.income.total - data.expenses.total : 0;

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl {...pullRefresh} tintColor={colors.accent} />
        }
      >
        <View style={styles.segment}>
          {(["expenses", "income"] as const).map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: zone === item }}
              onPress={() => setZone(item)}
              style={[
                styles.segmentItem,
                zone === item && styles.segmentActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  zone === item && styles.segmentTextActive,
                ]}
              >
                {item === "expenses"
                  ? t.statistics.expenses
                  : t.statistics.income}
              </Text>
            </Pressable>
          ))}
        </View>

        <PeriodPicker value={periodState} onChange={setPeriodState} />

        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && !data && (
          <Text style={styles.error}>{getErrorMessage(error)}</Text>
        )}

        {stats && data && (
          <View style={styles.summary}>
            <View style={styles.summaryTop}>
              <Text style={styles.summaryLabel}>
                {isExpenses ? t.statistics.spent : t.statistics.received}
                {filterCount > 0 ? t.statistics.filtered : ""}
              </Text>
              {isPlaceholderData && (
                <ActivityIndicator size="small" color={color} />
              )}
            </View>
            <Text style={[styles.total, { color }]}>
              {formatCurrency(stats.total)}
            </Text>
            <Text style={styles.summaryMuted}>
              {`${formatDate(stats.query.from)} – ${formatDate(stats.query.to)} · ${t.statistics.records(stats.count)}`}
            </Text>
            {stats.averagePerMonth !== null && (
              <Text style={styles.summaryText}>
                {t.statistics.average(formatCurrency(stats.averagePerMonth))}
              </Text>
            )}

            {comparison && (
              <View style={styles.comparison}>
                {totalChange !== null && (
                  <Text
                    style={[
                      styles.changeBadge,
                      styles[`change_${toneOf(totalChange)}`],
                    ]}
                  >
                    {formatChange(totalChange)}
                  </Text>
                )}
                <Text style={styles.comparisonText}>
                  {t.statistics.compare.text(
                    `${formatDate(comparison.from)} – ${formatDate(comparison.to)}`,
                    formatCurrency(comparison.total),
                  )}
                </Text>
              </View>
            )}

            {hasNoFilters && (
              <View style={styles.balance}>
                <View style={styles.balanceItem}>
                  <Text style={styles.balanceLabel}>
                    {isExpenses
                      ? t.statistics.incomeShort
                      : t.statistics.expensesShort}
                  </Text>
                  <Text style={styles.balanceValue}>
                    {formatCurrency(
                      isExpenses ? data.income.total : data.expenses.total,
                    )}
                  </Text>
                </View>
                <View style={styles.balanceItem}>
                  <Text style={styles.balanceLabel}>
                    {balance >= 0
                      ? t.statistics.balance
                      : t.statistics.overspend}
                  </Text>
                  <Text
                    style={[
                      styles.balanceValue,
                      {
                        color: balance >= 0 ? colors.positive : colors.danger,
                      },
                    ]}
                  >
                    {formatCurrency(Math.abs(balance))}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {data && (
          <View style={styles.filterBar}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpenSheet(zone)}
              style={({ pressed }) => [
                styles.filterButton,
                filterCount > 0 && styles.filterButtonActive,
                pressed && styles.pressed,
              ]}
            >
              <TabIcon
                name={{ ios: "line.3.horizontal.decrease", android: "tune" }}
                color={colors.text}
                size={18}
              />
              <Text style={styles.filterButtonText}>
                {isExpenses
                  ? t.statistics.expenseFilter
                  : t.statistics.incomeFilter}
                {filterCount > 0 ? ` · ${filterCount}` : ""}
              </Text>
            </Pressable>

            {isExpenses &&
              expenseTags.map((tag) => (
                <Chip
                  key={tag.key}
                  label={`${tag.label}  ✕`}
                  selected
                  onPress={() =>
                    setExpenseFilter((current) =>
                      removeExpenseTag(current, tag.key),
                    )
                  }
                />
              ))}

            {!isExpenses &&
              incomeTags.map((option) => (
                <Chip
                  key={option.id}
                  label={`${option.title}  ✕`}
                  selected
                  onPress={() =>
                    setIncomeIds((ids) => ids.filter((id) => id !== option.id))
                  }
                />
              ))}
          </View>
        )}

        {stats && stats.count === 0 && (
          <Text style={styles.empty}>
            {isExpenses ? t.statistics.emptyExpenses : t.statistics.emptyIncome}
          </Text>
        )}

        {stats && stats.count > 0 && (
          <Section
            title={
              isExpenses
                ? t.statistics.whereMoneyWent
                : t.statistics.whereMoneyCame
            }
            description={isExpenses ? t.statistics.tapGroup : undefined}
          >
            <ShareBar segments={rows} />
            <BreakdownList rows={rows} total={stats.total} />
          </Section>
        )}

        {stats && stats.count > 0 && stats.months.length > 1 && (
          <Section title={t.statistics.byMonth}>
            <MonthColumns rows={stats.months} color={color} />
          </Section>
        )}
      </ScrollView>

      {openSheet === "expenses" && data && (
        <ExpenseFilterSheet
          value={expenseFilter}
          groups={data.expenses.groupOptions}
          fixedOptions={data.expenses.fixedOptions}
          onClose={() => setOpenSheet(null)}
          onApply={(filter) => {
            setExpenseFilter(filter);
            setOpenSheet(null);
          }}
        />
      )}

      {openSheet === "income" && data && (
        <IncomeFilterSheet
          value={incomeIds}
          fixedOptions={data.income.options}
          entryOptions={uniqueOptions(
            data.income.monthOptions,
            data.income.options,
          )}
          onClose={() => setOpenSheet(null)}
          onApply={(ids) => {
            setIncomeIds(ids);
            setOpenSheet(null);
          }}
        />
      )}
    </>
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
  segment: {
    flexDirection: "row",
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    alignItems: "center",
    borderRadius: radius.md - 4,
    paddingVertical: 10,
  },
  segmentActive: {
    backgroundColor: colors.surfaceSecondary,
  },
  segmentText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  segmentTextActive: {
    color: colors.text,
    fontWeight: "600",
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  summary: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 20,
    gap: 4,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  total: {
    fontSize: 34,
    fontWeight: "700",
  },
  summaryText: {
    color: colors.text,
    fontSize: 15,
  },
  summaryMuted: {
    color: colors.textMuted,
    fontSize: 13,
  },
  comparison: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  changeBadge: {
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.md,
    fontSize: 13,
    fontWeight: "700",
  },
  change_good: {
    color: colors.positive,
    backgroundColor: "rgba(46, 230, 168, 0.14)",
  },
  change_bad: {
    color: colors.danger,
    backgroundColor: "rgba(248, 113, 113, 0.14)",
  },
  change_neutral: {
    color: colors.textSecondary,
    backgroundColor: colors.surfaceSecondary,
  },
  comparisonText: {
    flexShrink: 1,
    color: colors.textMuted,
    fontSize: 13,
  },
  balance: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  balanceItem: {
    flex: 1,
    gap: 2,
  },
  balanceLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  balanceValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  filterBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  filterButtonActive: {
    borderColor: colors.accent,
  },
  filterButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
});
