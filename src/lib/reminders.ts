import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import { getMessages } from "@/i18n";
import { getReminderDays, type ReminderDay } from "@/lib/budget-schedule";
import { formatCurrency, getCurrentMonth, shiftMonth } from "@/lib/format";
import type { SettingsData } from "@/types/api";

// Нагадування про постійні статті ставить сам телефон: сервер і інтернет
// о 12:00 не потрібні. Розклад оновлюється щоразу, як застосунок отримує дані

const CHANNEL_ID = "payments";
const HOUR = 12;
// Наперед: якщо застосунок не відкривали, нагадування приходитимуть ще два місяці
const MONTHS_AHEAD = 3;

const isSupported = Platform.OS !== "web";

if (isSupported) {
  // Показувати сповіщення й тоді, коли застосунок відкрито
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Канал має існувати ще до запиту дозволу, інакше Android 13+ не покаже вікно
const ensureChannel = async (): Promise<void> => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: getMessages().reminders.channel,
      importance: AndroidImportance.HIGH,
    });
  }
};

// Дозвіл на сповіщення: true — є. Вікно система показує лише раз,
// після відмови змінити рішення можна тільки в налаштуваннях телефону
export async function requestReminderPermission(): Promise<boolean> {
  if (!isSupported) {
    return false;
  }

  await ensureChannel();

  const current = await Notifications.getPermissionsAsync();

  if (current.granted || !current.canAskAgain) {
    return current.granted;
  }

  return (await Notifications.requestPermissionsAsync()).granted;
}

const getContent = ({ items }: ReminderDay) => {
  const t = getMessages().reminders;
  const toLine = (item: ReminderDay["items"][number]): string =>
    `${item.type === "fixed" ? t.fixed : t.income}: ${item.title}, ${formatCurrency(item.amount)}`;

  return {
    title: items.length === 1 ? toLine(items[0]) : t.many(items.length),
    body: items.length === 1 ? t.single : items.map(toLine).join("\n"),
  };
};

const scheduleAll = async (days: ReminderDay[]): Promise<void> => {
  // Інших сповіщень у застосунку немає, тож просто ставимо розклад заново
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const day of days) {
    const [year, month, date] = day.date.split("-").map(Number);
    const at = new Date(year, month - 1, date, HOUR);

    if (at.getTime() <= Date.now()) {
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      identifier: `payment-${day.date}`,
      content: getContent(day),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL_ID,
      },
    });
  }
};

// Оновлення йдуть по черзі: два одночасні лишили б зайві сповіщення
let queue: Promise<void> = Promise.resolve();

const enqueue = (task: () => Promise<void>): Promise<void> => {
  // Збій розкладу не має ламати екран: наступне оновлення спробує ще раз
  queue = queue.then(task).catch(() => undefined);

  return queue;
};

// Поставити нагадування за даними налаштувань; викликати лише для власника
export function syncReminders(
  data: Pick<SettingsData, "income" | "fixed">,
): Promise<void> {
  if (!isSupported) {
    return Promise.resolve();
  }

  const month = getCurrentMonth();
  const months = Array.from({ length: MONTHS_AHEAD }, (_, i) =>
    shiftMonth(month, i),
  );
  const days = getReminderDays(data, months);

  return enqueue(async () => {
    // Дзвінок могли ввімкнути на сайті: тоді дозвіл питаємо тут
    const isAllowed = days.length > 0 && (await requestReminderPermission());

    await scheduleAll(isAllowed ? days : []);
  });
}

// Після виходу на телефоні не лишається нагадувань із чужими сумами
export function clearReminders(): Promise<void> {
  return isSupported
    ? enqueue(() => Notifications.cancelAllScheduledNotificationsAsync())
    : Promise.resolve();
}
