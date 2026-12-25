import { useRouter } from "expo-router";
import type { BudgetItemType, BudgetRow, SettingsItem } from "@/types/api";

export type BudgetItemMode = "add" | "edit" | "previous";

// Відкриває форму статті: нова, поточна чи минулого місяця
export function useOpenBudgetItem() {
  const router = useRouter();

  // Стаття минулого місяця дати й нагадувань не має
  return (
    mode: BudgetItemMode,
    type: BudgetItemType,
    item?: SettingsItem & Partial<BudgetRow>,
  ) =>
    router.push({
      pathname: "/budget-item",
      params: {
        mode,
        type,
        id: item?.id ?? "",
        title: item?.title ?? "",
        amount: item ? String(item.amount) : "",
        day: item?.day ? String(item.day) : "",
        remindApp: item?.remindApp ? "1" : "",
        remindEmail: item?.remindEmail ? "1" : "",
      },
    });
}
