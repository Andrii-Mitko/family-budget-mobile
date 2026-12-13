import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CheckRow } from "@/components/check-row";
import { FilterSheet } from "@/components/filter-sheet";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import {
  describeExpenseFilter,
  EMPTY_EXPENSE_FILTER,
  getFixedState,
  getGroupState,
  toggleCategory,
  toggleFixedAll,
  toggleFixedItem,
  toggleGroup,
  type ExpenseFilter,
} from "@/lib/statistics";
import type { StatisticsGroupOption, StatisticsItemOption } from "@/types/api";

type ExpenseFilterSheetProps = {
  value: ExpenseFilter;
  groups: StatisticsGroupOption[];
  fixedOptions: StatisticsItemOption[];
  onApply: (filter: ExpenseFilter) => void;
  onClose: () => void;
};

const FIXED_KEY = "fixed";

// Розділ можна обрати цілком або розгорнути й обрати окремі категорії
export function ExpenseFilterSheet({
  value,
  groups,
  fixedOptions,
  onApply,
  onClose,
}: ExpenseFilterSheetProps) {
  const { t } = useI18n();

  const [draft, setDraft] = useState(value);
  // Одразу розгортаємо розділи, де обрано лише частину категорій
  const [expanded, setExpanded] = useState<string[]>(() => [
    ...groups
      .filter((group) => getGroupState(value, group) === "some")
      .map((group) => group.id),
    ...(getFixedState(value, fixedOptions) === "some" ? [FIXED_KEY] : []),
  ]);

  const toggleExpanded = (key: string) =>
    setExpanded((keys) =>
      keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key],
    );

  const expandButton = (key: string, count: number) =>
    count > 0 ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          expanded.includes(key) ? t.common.collapse : t.common.expand
        }
        onPress={() => toggleExpanded(key)}
        hitSlop={8}
        style={styles.expand}
      >
        <Text style={styles.expandText}>
          {expanded.includes(key) ? "▴" : "▾"}
        </Text>
      </Pressable>
    ) : null;

  const selectedCount = describeExpenseFilter(
    draft,
    groups,
    fixedOptions,
  ).length;
  const fixedState = getFixedState(draft, fixedOptions);

  return (
    <FilterSheet
      title={t.filters.expenseTitle}
      selectedCount={selectedCount}
      onClose={onClose}
      onReset={() => setDraft(EMPTY_EXPENSE_FILTER)}
      onApply={() => onApply(draft)}
    >
      <Text style={styles.hint}>{t.filters.expenseHint}</Text>

      {groups.map((group) => {
        const state = getGroupState(draft, group);
        const selected = group.categories.filter((category) =>
          draft.categoryIds.includes(category.id),
        ).length;

        return (
          <View key={group.id} style={styles.group}>
            <CheckRow
              label={`${group.icon ? `${group.icon} ` : ""}${group.name}`}
              state={state}
              muted={group.isHidden}
              hint={
                state === "some"
                  ? t.filters.selectedOf(selected, group.categories.length)
                  : undefined
              }
              onToggle={() =>
                setDraft((current) => toggleGroup(current, group))
              }
              accessory={expandButton(group.id, group.categories.length)}
            />

            {expanded.includes(group.id) &&
              group.categories.map((category) => (
                <CheckRow
                  key={category.id}
                  nested
                  label={category.name}
                  muted={category.isHidden}
                  state={
                    draft.groupIds.includes(group.id) ||
                    draft.categoryIds.includes(category.id)
                      ? "all"
                      : "none"
                  }
                  onToggle={() =>
                    setDraft((current) =>
                      toggleCategory(current, group, category.id),
                    )
                  }
                />
              ))}
          </View>
        );
      })}

      {fixedOptions.length > 0 && (
        <View style={styles.group}>
          <CheckRow
            label={t.filters.fixedExpenses}
            state={fixedState}
            hint={
              fixedState === "some"
                ? t.filters.selectedOf(
                    draft.fixedIds.length,
                    fixedOptions.length,
                  )
                : undefined
            }
            onToggle={() =>
              setDraft((current) => toggleFixedAll(current, fixedOptions))
            }
            accessory={expandButton(FIXED_KEY, fixedOptions.length)}
          />

          {expanded.includes(FIXED_KEY) &&
            fixedOptions.map((option) => (
              <CheckRow
                key={option.id}
                nested
                label={option.title}
                state={
                  draft.includeFixed || draft.fixedIds.includes(option.id)
                    ? "all"
                    : "none"
                }
                onToggle={() =>
                  setDraft((current) =>
                    toggleFixedItem(current, fixedOptions, option.id),
                  )
                }
              />
            ))}
        </View>
      )}
    </FilterSheet>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  group: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: 2,
  },
  expand: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  expandText: {
    color: colors.textSecondary,
    fontSize: 18,
  },
});
