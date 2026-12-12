import { useRouter } from "expo-router";
import type { BudgetItemType, SettingsItem } from "@/types/api";

export type BudgetItemMode = "add" | "edit" | "previous";

// Відкриває форму статті: нова, поточна чи минулого місяця
export function useOpenBudgetItem() {
  const router = useRouter();

  return (mode: BudgetItemMode, type: BudgetItemType, item?: SettingsItem) =>
    router.push({
      pathname: "/budget-item",
      params: {
        mode,
        type,
        id: item?.id ?? "",
        title: item?.title ?? "",
        amount: item ? String(item.amount) : "",
      },
    });
}
