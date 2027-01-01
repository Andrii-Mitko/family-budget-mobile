import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { getTodayIso } from "@/lib/format";

const subscribe = (onChange: () => void) => {
  const subscription = AppState.addEventListener("change", onChange);

  return () => subscription.remove();
};

// Сьогодні, YYYY-MM-DD. Застосунок може лишатися в пам'яті й після опівночі,
// тож екрани вкладок беруть дату звідси
export const useToday = (): string =>
  useSyncExternalStore(subscribe, getTodayIso, getTodayIso);
