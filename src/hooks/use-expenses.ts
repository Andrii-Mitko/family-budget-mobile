import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { formatTimeNow, getTodayIso } from "@/lib/format";
import type {
  CurrentMember,
  ExpenseListItem,
  ExpenseUpdate,
  ExpensesTodayResponse,
  MonthExpensesResponse,
  NewExpense,
} from "@/types/api";

const TODAY_KEY = ["expenses", "today"] as const;
const ADD_EXPENSE_KEY = ["expenses", "add"] as const;

// Що треба, щоб прибрати тимчасовий запис, якщо сервер його не прийняв
type OptimisticExpense = { tempId: string; amount: number } | undefined;

// Категорії для вибору й сьогоднішні витрати
export function useTodayExpenses() {
  return useQuery({
    queryKey: TODAY_KEY,
    queryFn: () => apiFetch<ExpensesTodayResponse>("/expenses/today"),
  });
}

// Витрати за місяць по днях; month — YYYY-MM
export function useMonthExpenses(month: string) {
  return useQuery({
    queryKey: ["expenses", "month", month],
    queryFn: () =>
      apiFetch<MonthExpensesResponse>(`/expenses/month?m=${month}`),
    // Поки вантажиться новий місяць, лишаємо на екрані попередній
    placeholderData: keepPreviousData,
  });
}

// Після зміни витрат оновлюємо і список, і ліміт на головному екрані
function useInvalidateBudget() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
    ]);
}

// Оптимістичне додавання: витрата за сьогодні одразу з'являється в списку,
// а сервер підтверджує її у фоні. Помилка — тимчасовий запис зникає
export function useAddExpense() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateBudget();

  return useMutation({
    mutationKey: ADD_EXPENSE_KEY,
    mutationFn: (expense: NewExpense) =>
      apiFetch<{ id: string }>("/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      }),
    onMutate: async (expense): Promise<OptimisticExpense> => {
      const today = getTodayIso();

      // Витрата за інший день у "Сьогодні" не потрапляє
      if ((expense.date ?? today) !== today) {
        return undefined;
      }

      // Щоб відповідь старого запиту не перезаписала тимчасовий рядок
      await queryClient.cancelQueries({ queryKey: TODAY_KEY });

      const current =
        queryClient.getQueryData<ExpensesTodayResponse>(TODAY_KEY);

      if (!current) {
        return undefined;
      }

      const category = current.groups
        .flatMap((group) => group.categories)
        .find((item) => item.id === expense.categoryId);
      const me = queryClient.getQueryData<CurrentMember>(["me"]);
      const tempId = `pending-${Date.now()}`;

      const row: ExpenseListItem = {
        id: tempId,
        categoryId: expense.categoryId,
        categoryName: category?.name ?? "",
        amount: expense.amount,
        date: today,
        comment: expense.comment ?? null,
        authorName: me?.displayName ?? "",
        time: formatTimeNow(),
        canDelete: false,
        canEdit: false,
        pending: true,
      };

      queryClient.setQueryData<ExpensesTodayResponse>(TODAY_KEY, {
        ...current,
        expenses: [row, ...current.expenses],
        dayTotal: current.dayTotal + expense.amount,
      });

      return { tempId, amount: expense.amount };
    },
    // Прибираємо саме цей запис: інші, додані поспіль, лишаються
    onError: (_error, _expense, optimistic) => {
      if (!optimistic) {
        return;
      }

      queryClient.setQueryData<ExpensesTodayResponse>(TODAY_KEY, (current) =>
        current
          ? {
              ...current,
              expenses: current.expenses.filter(
                (item) => item.id !== optimistic.tempId,
              ),
              dayTotal: current.dayTotal - optimistic.amount,
            }
          : current,
      );
    },
    // Справжні дані з сервера — коли завершилось останнє з додавань поспіль
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ADD_EXPENSE_KEY }) === 1) {
        return invalidate();
      }
    },
  });
}

export function useDeleteExpense() {
  const invalidate = useInvalidateBudget();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ id: string }>(`/expenses/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useUpdateExpense(id: string) {
  const invalidate = useInvalidateBudget();

  return useMutation({
    mutationFn: (expense: ExpenseUpdate) =>
      apiFetch<{ id: string }>(`/expenses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      }),
    onSuccess: invalidate,
  });
}
