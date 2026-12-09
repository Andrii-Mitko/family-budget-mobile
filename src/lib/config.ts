const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("Не задано EXPO_PUBLIC_API_URL у .env.local");
}

// Адреса вебзастосунку без слеша в кінці, наприклад http://192.168.1.10:3000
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
