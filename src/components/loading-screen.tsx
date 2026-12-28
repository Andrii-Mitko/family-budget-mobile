import { ActivityIndicator, StyleSheet, View } from "react-native";
import { StatusScreen } from "@/components/status-screen";
import { colors, screenBackground } from "@/constants/theme";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";

type LoadingScreenProps = {
  error: Error | null;
  isFetching: boolean;
  onRetry: () => void;
};

// Поки даних немає: завантаження, а якщо не вдалося — причина й повтор.
// Без цього екран лишався б з колесом завантаження назавжди
export function LoadingScreen({
  error,
  isFetching,
  onRetry,
}: LoadingScreenProps) {
  const { t } = useI18n();

  if (error && !isFetching) {
    return (
      <StatusScreen
        icon={{ ios: "exclamationmark.triangle", android: "warning" }}
        title={t.home.loadFailedTitle}
        text={getErrorMessage(error)}
        actionTitle={t.errorScreen.retry}
        onAction={onRetry}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    ...screenBackground,
  },
});
