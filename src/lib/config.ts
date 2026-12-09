const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("Не задано EXPO_PUBLIC_API_URL у .env.local");
}

// Адреса вебзастосунку без слеша в кінці, наприклад http://192.168.1.10:3000
export const API_URL: string = apiUrl.replace(/\/$/, "");

// Поки інтерфейс лише українською; мову для API підставимо з налаштувань пізніше
export const LANGUAGE = "uk";
