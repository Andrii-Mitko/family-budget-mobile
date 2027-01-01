import { ItemRow } from "@/components/item-row";
import { showToast } from "@/components/toast";
import { useSetBudgetItemPaid } from "@/hooks/use-settings";
import { useToday } from "@/hooks/use-today";
import { useI18n } from "@/i18n";
import { getItemDate, isPaid } from "@/lib/budget-schedule";
import { getErrorMessage } from "@/lib/errors";
import { formatShortDate } from "@/lib/format";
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

  const month = useToday().slice(0, 7);
  const isDone = isPaid(item, month);
  const date = item.day ? getItemDate(item.day, month) : null;

  return (
    <ItemRow
      title={item.title}
      amount={item.amount}
      onPress={onPress}
      status={t.budget[isDone ? "paid" : "unpaid"][type]}
      note={date ? formatShortDate(date) : undefined}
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
