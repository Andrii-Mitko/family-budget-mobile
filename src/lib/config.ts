// Сайт у продакшні: APK і оновлення EAS Update завжди ходять сюди
const PRODUCTION_API_URL = "https://family-budget-gamma-lilac.vercel.app";

// У розробці (Expo Go) — адреса комп'ютера з .env.local. У зібраних версіях
// беремо лише продакшн, щоб локальна адреса не потрапила в оновлення
const apiUrl = __DEV__ ? process.env.EXPO_PUBLIC_API_URL : PRODUCTION_API_URL;

if (!apiUrl) {
  throw new Error("Не задано EXPO_PUBLIC_API_URL у .env.local");
}

// Адреса вебзастосунку без слеша в кінці
export const API_URL: string = apiUrl.replace(/\/$/, "");

// Скільки чекати відповіді сервера, перш ніж показати "немає зв'язку"
export const REQUEST_TIMEOUT_MS = 15_000;

// Поки інтерфейс лише українською; мову для API підставимо з налаштувань пізніше
export const LANGUAGE = "uk";

// Сторінки вебу, які застосунок відкриває в браузері
export const WEB_LINKS = {
  forgotPassword: `${API_URL}/forgot-password`,
  terms: `${API_URL}/terms`,
  privacy: `${API_URL}/privacy`,
} as const;
