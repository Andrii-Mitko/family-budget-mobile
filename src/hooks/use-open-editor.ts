import { useRouter } from "expo-router";
import type { ExpenseListItem, IncomeEntryRow } from "@/types/api";

// Відкриває форму редагування; дані запису передаємо параметрами,
// щоб форма з'явилася миттєво, без окремого запиту на сервер
export function useOpenEditor() {
  const router = useRouter();

  const openExpense = (expense: ExpenseListItem) =>
    router.push({
      pathname: "/edit-expense",
      params: {
        id: expense.id,
        categoryId: expense.categoryId,
        categoryName: expense.categoryName,
        amount: String(expense.amount),
        date: expense.date,
        comment: expense.comment ?? "",
        canDelete: expense.canDelete ? "1" : "0",
      },
    });

  const openIncome = (entry: IncomeEntryRow) =>
    router.push({
      pathname: "/edit-income",
      params: {
        id: entry.id,
        title: entry.title,
        amount: String(entry.amount),
        date: entry.date,
        comment: entry.comment ?? "",
        canDelete: entry.canDelete ? "1" : "0",
      },
    });

  return { openExpense, openIncome };
}
