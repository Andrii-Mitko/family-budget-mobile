import { Alert } from "react-native";
import { useDeleteExpense } from "@/hooks/use-expenses";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import type { ExpenseListItem } from "@/types/api";

// Питає підтвердження і видаляє витрату; спільне для екранів "Витрати" і "Місяць"
export function useConfirmDeleteExpense() {
  const { t } = useI18n();

  const deleteExpense = useDeleteExpense();

  return (expense: ExpenseListItem) => {
    Alert.alert(
      t.expenses.deleteTitle,
      t.expenses.deleteMessage(
        expense.categoryName,
        formatCurrency(expense.amount),
      ),
      [
        { text: t.common.cancel, style: "cancel" },
        {
          text: t.common.delete,
          style: "destructive",
          onPress: () =>
            deleteExpense.mutate(expense.id, {
              onError: (error) =>
                Alert.alert(t.common.deleteFailed, getErrorMessage(error)),
            }),
        },
      ],
    );
  };
}
