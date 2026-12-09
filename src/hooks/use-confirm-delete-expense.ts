import { Alert } from "react-native";
import { useDeleteExpense } from "@/hooks/use-expenses";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import type { ExpenseListItem } from "@/types/api";

// Питає підтвердження і видаляє витрату; спільне для екранів "Витрати" і "Місяць"
export function useConfirmDeleteExpense() {
  const deleteExpense = useDeleteExpense();

  return (expense: ExpenseListItem) => {
    Alert.alert(
      "Видалити витрату?",
      `${expense.categoryName}: ${formatCurrency(expense.amount)}. Цю дію не можна скасувати.`,
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: () =>
            deleteExpense.mutate(expense.id, {
              onError: (error) =>
                Alert.alert("Не вдалося видалити", getErrorMessage(error)),
            }),
        },
      ],
    );
  };
}
