import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { getCurrentMonth, getTodayIso } from "@/lib/format";
import type {
  CurrentMember,
  IncomeEntryRow,
  IncomeOverview,
  IncomeUpdate,
  NewIncome,
} from "@/types/api";

const INCOME_KEY = ["income"] as const;
const ADD_INCOME_KEY = ["income", "add"] as const;

// Що треба, щоб прибрати тимчасовий запис, якщо сервер його не прийняв
type OptimisticIncome = { tempId: string; amount: number } | undefined;

// Доходи поточного місяця з підказками назв
export function useIncome() {
  return useQuery({
    queryKey: ["income"],
    queryFn: () => apiFetch<IncomeOverview>("/income"),
  });
}

// Доходи будь-якого місяця, наприклад минулого; month — YYYY-MM.
// Ключ починається з "income", тож після змін оновлюється разом з рештою
export function useMonthIncome(month: string) {
  return useQuery({
    queryKey: ["income", "month", month],
    queryFn: () => apiFetch<IncomeOverview>(`/income?m=${month}`),
  });
}

// Після зміни доходів оновлюємо і список, і ліміт на головному екрані
function useInvalidateIncome() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["income"] }),
      queryClient.invalidateQueries({ queryKey: ["home"] }),
    ]);
}

// Оптимістичне додавання: дохід поточного місяця одразу з'являється в списку,
// а сервер підтверджує його у фоні. Помилка — тимчасовий запис зникає
export function useAddIncome() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationKey: ADD_INCOME_KEY,
    mutationFn: (income: NewIncome) =>
      apiFetch<{ id: string }>("/income", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      }),
    onMutate: async (income): Promise<OptimisticIncome> => {
      const date = income.date ?? getTodayIso();

      // Список показує лише поточний місяць
      if (!date.startsWith(getCurrentMonth())) {
        return undefined;
      }

      await queryClient.cancelQueries({ queryKey: INCOME_KEY, exact: true });

      const current = queryClient.getQueryData<IncomeOverview>(INCOME_KEY);

      if (!current) {
        return undefined;
      }

      const me = queryClient.getQueryData<CurrentMember>(["me"]);
      const tempId = `pending-${Date.now()}`;

      const row: IncomeEntryRow = {
        id: tempId,
        title: income.title,
        amount: income.amount,
        date,
        comment: income.comment ?? null,
        authorName: me?.displayName ?? "",
        canDelete: false,
        canEdit: false,
        carryover: null,
        pending: true,
      };

      // Сервер сортує від нових до старих днів: ставимо перед першим записом
      // за цей самий або раніший день
      const index = current.entries.findIndex((entry) => entry.date <= date);
      const entries = [...current.entries];
      entries.splice(index === -1 ? entries.length : index, 0, row);

      queryClient.setQueryData<IncomeOverview>(INCOME_KEY, {
        ...current,
        entries,
        total: current.total + income.amount,
        count: current.count + 1,
      });

      return { tempId, amount: income.amount };
    },
    // Прибираємо саме цей запис: інші, додані поспіль, лишаються
    onError: (_error, _income, optimistic) => {
      if (!optimistic) {
        return;
      }

      queryClient.setQueryData<IncomeOverview>(INCOME_KEY, (current) =>
        current
          ? {
              ...current,
              entries: current.entries.filter(
                (entry) => entry.id !== optimistic.tempId,
              ),
              total: current.total - optimistic.amount,
              count: current.count - 1,
            }
          : current,
      );
    },
    // Справжні дані з сервера — коли завершилось останнє з додавань поспіль
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ADD_INCOME_KEY }) === 1) {
        return invalidate();
      }
    },
  });
}

export function useDeleteIncome() {
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ id: string }>(`/income/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useUpdateIncome(id: string) {
  const invalidate = useInvalidateIncome();

  return useMutation({
    mutationFn: (income: IncomeUpdate) =>
      apiFetch<{ id: string }>(`/income/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(income),
      }),
    onSuccess: invalidate,
  });
}
