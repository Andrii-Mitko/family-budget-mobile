import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { colors, radius, screenBackground } from "@/constants/theme";
import { usePendingMembers, useReviewMember } from "@/hooks/use-members";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import type { PendingMember } from "@/types/api";

export default function RequestsScreen() {
  const { t } = useI18n();

  const { data, error, isPending, refetch } = usePendingMembers();
  const pullRefresh = usePullRefresh(refetch);
  const reviewMember = useReviewMember();

  const approve = (member: PendingMember) =>
    reviewMember.mutate(
      { id: member.id, status: "active" },
      {
        onError: (mutationError) =>
          Alert.alert(t.requests.acceptFailed, getErrorMessage(mutationError)),
      },
    );

  // Відхилення не скасувати, тому питаємо підтвердження, як на сайті
  const reject = (member: PendingMember) =>
    Alert.alert(t.requests.rejectTitle, member.displayName, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.requests.reject,
        style: "destructive",
        onPress: () =>
          reviewMember.mutate(
            { id: member.id, status: "rejected" },
            {
              onError: (mutationError) =>
                Alert.alert(
                  t.requests.rejectFailed,
                  getErrorMessage(mutationError),
                ),
            },
          ),
      },
    ]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl {...pullRefresh} tintColor={colors.accent} />
      }
    >
      <Text style={styles.hint}>{t.requests.hint}</Text>

      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {data?.members.length === 0 && (
        <Text style={styles.empty}>{t.requests.empty}</Text>
      )}

      {data?.members.map((member) => {
        const isBusy =
          reviewMember.isPending && reviewMember.variables?.id === member.id;

        return (
          <View key={member.id} style={styles.card}>
            <Text style={styles.name}>{member.displayName}</Text>
            <View style={styles.actions}>
              <View style={styles.action}>
                <Button
                  title={t.requests.accept}
                  onPress={() => approve(member)}
                  loading={
                    isBusy && reviewMember.variables?.status === "active"
                  }
                  disabled={isBusy}
                />
              </View>
              <View style={styles.action}>
                <Button
                  title={t.requests.reject}
                  variant="secondary"
                  onPress={() => reject(member)}
                  loading={
                    isBusy && reviewMember.variables?.status === "rejected"
                  }
                  disabled={isBusy}
                />
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  name: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  action: {
    flex: 1,
  },
});
