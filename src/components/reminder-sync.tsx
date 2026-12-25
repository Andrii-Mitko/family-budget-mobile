import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { useMe } from "@/hooks/use-profile";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { clearReminders, syncReminders } from "@/lib/reminders";

// Нічого не малює: тримає розклад нагадувань у телефоні таким, як дані власника
export function ReminderSync() {
  const { language } = useI18n();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const isOwner = me?.role === "owner" && me.status === "active";
  const { data } = useSettings({ enabled: isOwner });

  useEffect(() => {
    if (me && !isOwner) {
      void clearReminders();
    }
  }, [me, isOwner]);

  // language: тексти сповіщень теж міняють мову
  useEffect(() => {
    if (isOwner && data) {
      void syncReminders(data);
    }
  }, [isOwner, data, language]);

  // Дату могли змінити на сайті: перечитуємо, щойно застосунок знову на екрані
  useEffect(() => {
    if (!isOwner) {
      return;
    }

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void queryClient.invalidateQueries({ queryKey: ["settings"] });
      }
    });

    return () => subscription.remove();
  }, [isOwner, queryClient]);

  // На сайті (попередній перегляд) сповіщень немає
  return Platform.OS === "web" || !isOwner ? null : <OpenBudgetOnTap />;
}

// Натискання на сповіщення відкриває «Постійні доходи й витрати»
function OpenBudgetOnTap() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const handledId = useRef<string | null>(null);

  useEffect(() => {
    const id = response?.notification.request.identifier;

    if (!id?.startsWith("payment-") || handledId.current === id) {
      return;
    }

    handledId.current = id;
    Notifications.clearLastNotificationResponse();
    router.push("/budget");
  }, [response, router]);

  return null;
}
