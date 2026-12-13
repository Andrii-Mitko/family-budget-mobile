import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { CheckRow } from "@/components/check-row";
import { FilterSheet } from "@/components/filter-sheet";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { toggleId } from "@/lib/statistics";
import type { StatisticsItemOption } from "@/types/api";

type IncomeFilterSheetProps = {
  value: string[];
  // Постійні доходи з налаштувань
  fixedOptions: StatisticsItemOption[];
  // Разові доходи, згруповані за назвою
  entryOptions: StatisticsItemOption[];
  onApply: (ids: string[]) => void;
  onClose: () => void;
};

export function IncomeFilterSheet({
  value,
  fixedOptions,
  entryOptions,
  onApply,
  onClose,
}: IncomeFilterSheetProps) {
  const { t } = useI18n();

  const [draft, setDraft] = useState(value);

  const renderOptions = (options: StatisticsItemOption[]) =>
    options.map((option) => (
      <CheckRow
        key={option.id}
        label={option.title}
        state={draft.includes(option.id) ? "all" : "none"}
        onToggle={() => setDraft((ids) => toggleId(ids, option.id))}
      />
    ));

  return (
    <FilterSheet
      title={t.filters.incomeTitle}
      selectedCount={draft.length}
      onClose={onClose}
      onReset={() => setDraft([])}
      onApply={() => onApply(draft)}
    >
      <Text style={styles.hint}>{t.filters.incomeHint}</Text>

      {fixedOptions.length > 0 && (
        <>
          <Text style={styles.heading}>{t.filters.fixedIncome}</Text>
          {renderOptions(fixedOptions)}
        </>
      )}

      {entryOptions.length > 0 && (
        <>
          <Text style={styles.heading}>{t.filters.oneTimeIncome}</Text>
          {renderOptions(entryOptions)}
        </>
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
  heading: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    marginTop: 12,
  },
});
