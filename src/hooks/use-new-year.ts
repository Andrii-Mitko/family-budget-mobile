import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { getCurrentSecond, isNewYearSeason } from "@/lib/new-year";

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;

type Subscribe = (onChange: () => void) => () => void;

// Будить рівно на початку кожного проміжку й коли застосунок знову на екрані
const every =
  (interval: number): Subscribe =>
  (onChange) => {
    let timer: ReturnType<typeof setTimeout>;

    const schedule = () => {
      timer = setTimeout(
        () => {
          onChange();
          schedule();
        },
        interval - (Date.now() % interval),
      );
    };

    schedule();
    const subscription = AppState.addEventListener("change", onChange);

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  };

const everySecond = every(SECOND_MS);
const everyMinute = every(MINUTE_MS);
const never: Subscribe = () => () => undefined;

const getSeason = (): boolean => isNewYearSeason(getCurrentSecond());

// Поточна секунда для відліку; isActive: false зупиняє годинник
export const useCurrentSecond = (isActive: boolean): number =>
  useSyncExternalStore(
    isActive ? everySecond : never,
    getCurrentSecond,
    getCurrentSecond,
  );

// Чи зараз новорічний сезон. Екран перемальовується, лише коли він почався
// чи закінчився, а не щосекунди
export const useNewYearSeason = (): boolean =>
  useSyncExternalStore(everyMinute, getSeason, getSeason);
