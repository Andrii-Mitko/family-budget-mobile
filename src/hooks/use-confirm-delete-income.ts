import { Alert } from "react-native";
import { useDeleteIncome } from "@/hooks/use-income";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import type { IncomeEntryRow } from "@/types/api";

// Питає підтвердження і видаляє дохід; спільне для "Доходів" і "Минулого місяця"
export function useConfirmDeleteIncome() {
  const { t } = useI18n();

  const deleteIncome = useDeleteIncome();

  return (entry: IncomeEntryRow) => {
    // Перенос залишку в базі збережено українською, показуємо мовою застосунку
    const title = entry.carryover
      ? t.income.carryover[entry.carryover]
      : entry.title;

    Alert.alert(
      t.income.deleteTitle,
      t.income.deleteMessage(title, formatCurrency(entry.amount)),
      [
        { text: t.common.cancel, style: "cancel" },
        {
          text: t.common.delete,
          style: "destructive",
          onPress: () =>
            deleteIncome.mutate(entry.id, {
              onError: (error) =>
                Alert.alert(t.common.deleteFailed, getErrorMessage(error)),
            }),
        },
      ],
    );
  };
}
