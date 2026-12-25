import { ItemRow } from "@/components/item-row";
import { showToast } from "@/components/toast";
import { useSetBudgetItemPaid } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { getItemDate, isPaid } from "@/lib/budget-schedule";
import { getErrorMessage } from "@/lib/errors";
import { formatLongDate, formatShortDate, getCurrentMonth } from "@/lib/format";
import type { BudgetItemType, BudgetRow } from "@/types/api";

type BudgetRowItemProps = {
  item: BudgetRow;
  type: BudgetItemType;
  onPress: () => void;
};

// Стаття поточного місяця: позначка «Сплачено», дата й дзвіночок, як на сайті
export function BudgetRowItem({ item, type, onPress }: BudgetRowItemProps) {
  const { t } = useI18n();
  const setPaid = useSetBudgetItemPaid();

  const month = getCurrentMonth();
  const isDone = isPaid(item, month);
  const date = item.day ? getItemDate(item.day, month) : null;
  // "10 січня 2027 року", а після позначки коротше: "Сплачено · 10.01.2027"
  const note = isDone
    ? [t.budget.paid[type], date && formatShortDate(date)]
        .filter(Boolean)
        .join(" · ")
    : date && formatLongDate(date);

  return (
    <ItemRow
      title={item.title}
      amount={item.amount}
      onPress={onPress}
      note={note ?? undefined}
      // Сплачена стаття вже не нагадає, тож і дзвіночка немає
      hasReminder={!isDone && (item.remindApp || item.remindEmail)}
      paid={{
        isPaid: isDone,
        label: t.budget.markPaid[type](item.title),
        onToggle: () =>
          setPaid.mutate(
            { id: item.id, paid: !isDone },
            {
              onError: (error) =>
                showToast(t.common.notSaved(getErrorMessage(error))),
            },
          ),
      }}
    />
  );
}
