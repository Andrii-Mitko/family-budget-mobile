import * as SecureStore from "expo-secure-store";
import { useState } from "react";

// Що показувати великими цифрами на головній, як перемикач на сайті
export type HomeView = "limit" | "remaining";

const STORAGE_KEY = "familybudget_home_view";

function readView(): HomeView {
  try {
    return SecureStore.getItem(STORAGE_KEY) === "remaining"
      ? "remaining"
      : "limit";
  } catch {
    // Сховище недоступне — показуємо ліміт, як сайт за замовчуванням
    return "limit";
  }
}

// Вибір запам'ятовується на телефоні й лишається після перезапуску
export function useHomeView() {
  const [view, setView] = useState<HomeView>(readView);

  const toggle = () => {
    const next: HomeView = view === "limit" ? "remaining" : "limit";

    setView(next);
    void SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => undefined);
  };

  return { view, toggle };
}
