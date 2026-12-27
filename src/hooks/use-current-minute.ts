import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { getCurrentMinute } from "@/lib/new-year";

const MINUTE_MS = 60_000;

// Будить рівно на початку хвилини й коли застосунок знову на екрані
function subscribe(onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;

  const schedule = () => {
    timer = setTimeout(
      () => {
        onChange();
        schedule();
      },
      MINUTE_MS - (Date.now() % MINUTE_MS),
    );
  };

  schedule();
  const subscription = AppState.addEventListener("change", onChange);

  return () => {
    clearTimeout(timer);
    subscription.remove();
  };
}

export const useCurrentMinute = (): number =>
  useSyncExternalStore(subscribe, getCurrentMinute, getCurrentMinute);
