import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "@/lib/config";

// Сесія зберігається в захищеному сховищі телефона, а не в cookie браузера
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({
      scheme: "familybudget",
      storagePrefix: "familybudget",
      storage: SecureStore,
    }),
  ],
});
