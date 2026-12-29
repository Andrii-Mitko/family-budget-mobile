import type { IncomeEntryRow } from "@/types/api";

// Залишок чи перевитрата минулого місяця, а не нові гроші
export const isCarryover = (
  entry: Pick<IncomeEntryRow, "carryover">,
): boolean => entry.carryover !== null;
