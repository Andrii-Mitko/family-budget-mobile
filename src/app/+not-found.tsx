import { router } from "expo-router";
import { StatusScreen } from "@/components/status-screen";
import { useI18n } from "@/i18n";

// Посилання на екран, якого немає в застосунку
export default function NotFoundScreen() {
  const { t } = useI18n();

  return (
    <StatusScreen
      icon={{ ios: "magnifyingglass", android: "search_off" }}
      title={t.notFound.title}
      text={t.notFound.text}
      actionTitle={t.notFound.home}
      onAction={() => router.replace("/")}
    />
  );
}
