import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useState, type ReactNode } from "react";
import { en } from "@/i18n/en";
import { uk, type Messages } from "@/i18n/uk";

export type Language = "uk" | "en";

// Назви мов пишемо самою мовою, щоб їх знайшов той, хто нею читає
export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "uk", label: "Українська" },
  { id: "en", label: "English" },
];

const DICTIONARIES: Record<Language, Messages> = { uk, en };

// Тег для Intl: дати, місяці, суми
const INTL_LOCALES: Record<Language, string> = {
  uk: "uk-UA",
  en: "en-US",
};

const STORAGE_KEY = "familybudget_language";

function readLanguage(): Language {
  try {
    return SecureStore.getItem(STORAGE_KEY) === "en" ? "en" : "uk";
  } catch {
    // Сховище недоступне — українська, як на сайті за замовчуванням
    return "uk";
  }
}

// Поточна мова для коду поза компонентами: запити до API, формат дат і сум,
// тексти помилок. Компоненти беруть мову з useI18n, щоб перемальовуватись
let currentLanguage: Language = readLanguage();

export const getLanguage = (): Language => currentLanguage;
export const getMessages = (): Messages => DICTIONARIES[currentLanguage];
export const getIntlLocale = (): string => INTL_LOCALES[currentLanguage];

function saveLanguage(language: Language): void {
  currentLanguage = language;
  void SecureStore.setItemAsync(STORAGE_KEY, language).catch(() => undefined);
}

type I18nValue = {
  language: Language;
  t: Messages;
  setLanguage: (language: Language) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

// Має стояти всередині QueryClientProvider: після зміни мови дані
// перезавантажуються, бо частину підписів (місяці, «Постійні витрати») формує сервер
export function I18nProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [language, setLanguageState] = useState<Language>(getLanguage);

  const setLanguage = (next: Language) => {
    saveLanguage(next);
    setLanguageState(next);
    void queryClient.invalidateQueries();
  };

  return (
    <I18nContext.Provider
      value={{ language, t: DICTIONARIES[language], setLanguage }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);

  if (!value) {
    throw new Error("useI18n потрібно викликати всередині I18nProvider");
  }

  return value;
}
