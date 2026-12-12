import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { Section } from "@/components/section";
import { colors, radius } from "@/constants/theme";
import { useHome } from "@/hooks/use-home";
import { useMe } from "@/hooks/use-profile";
import {
  useRegenerateInviteCode,
  useSetMemberRole,
  useSettings,
} from "@/hooks/use-settings";
import { getErrorMessage } from "@/lib/errors";
import { formatInviteCode } from "@/lib/format";
import type { MemberRole, SettingsMember } from "@/types/api";

const ROLE_LABEL: Record<MemberRole, string> = {
  owner: "Власник",
  admin: "Керуючий",
  member: "Учасник",
};

// Учасники й запрошення: заявки, ролі, код; для власника й керуючих
export default function SettingsScreen() {
  const router = useRouter();
  const { data: me } = useMe();
  const { data, error, isPending, isRefetching, refetch } = useSettings();
  // Кількість нових заявок уже є в даних головного екрана
  const { data: home } = useHome();
  const pendingCount = home?.pendingCount ?? 0;

  const regenerateCode = useRegenerateInviteCode();
  const setMemberRole = useSetMemberRole();

  const isOwner = me?.role === "owner";

  const shareCode = (code: string) =>
    void Share.share({
      message: `Код для приєднання до нашої сім’ї в Family Budget: ${formatInviteCode(code)}`,
    });

  const confirmRegenerate = () =>
    Alert.alert(
      "Згенерувати новий код?",
      "Старий код одразу перестане діяти. Ті, хто ще не приєднався, мають отримати новий.",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Згенерувати",
          onPress: () =>
            regenerateCode.mutate(undefined, {
              onError: (mutationError) =>
                Alert.alert("Не вдалося", getErrorMessage(mutationError)),
            }),
        },
      ],
    );

  const toggleRole = (member: SettingsMember) =>
    setMemberRole.mutate(
      { id: member.id, role: member.role === "admin" ? "member" : "admin" },
      {
        onError: (mutationError) =>
          Alert.alert(
            "Не вдалося змінити роль",
            getErrorMessage(mutationError),
          ),
      },
    );

  const activeMembers = data?.members.filter(
    (member) => member.status === "active",
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.accent}
        />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {pendingCount > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/requests")}
          style={({ pressed }) => [styles.requests, pressed && styles.pressed]}
        >
          <Text style={styles.requestsText}>
            Нові заявки на приєднання: {pendingCount}
          </Text>
          <Text style={styles.requestsLink}>Переглянути ›</Text>
        </Pressable>
      )}

      {activeMembers && activeMembers.length > 0 && (
        <Section title="Учасники">
          {activeMembers.map((member) => {
            const canToggle = isOwner && member.role !== "owner";
            const isBusy =
              setMemberRole.isPending &&
              setMemberRole.variables?.id === member.id;

            return (
              <View key={member.id} style={styles.member}>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.displayName}</Text>
                  <Text style={styles.memberRole}>
                    {ROLE_LABEL[member.role]}
                  </Text>
                </View>
                {canToggle && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={isBusy}
                    onPress={() => toggleRole(member)}
                    style={({ pressed }) => [
                      styles.roleButton,
                      (pressed || isBusy) && styles.pressed,
                    ]}
                  >
                    <Text style={styles.roleButtonText}>
                      {member.role === "admin"
                        ? "Забрати права"
                        : "Зробити керуючим"}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </Section>
      )}

      {data?.inviteCode && (
        <Section
          title="Запрошення в сім’ю"
          description="Передайте код людині, яка має приєднатися. Після реєстрації заявку потрібно підтвердити."
        >
          <Text style={styles.code} selectable>
            {formatInviteCode(data.inviteCode)}
          </Text>
          <Button
            title="Поділитися кодом"
            onPress={() => shareCode(data.inviteCode ?? "")}
          />
          {isOwner && (
            <Text
              style={styles.link}
              accessibilityRole="button"
              onPress={confirmRegenerate}
            >
              {regenerateCode.isPending
                ? "Генеруємо…"
                : "Згенерувати новий код"}
            </Text>
          )}
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  code: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 4,
    textAlign: "center",
    paddingVertical: 8,
  },
  link: {
    color: colors.accent,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 6,
  },
  member: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    color: colors.text,
    fontSize: 16,
  },
  memberRole: {
    color: colors.textMuted,
    fontSize: 13,
  },
  roleButton: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  roleButtonText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.6,
  },
  requests: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    padding: 16,
  },
  requestsText: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  requestsLink: {
    color: colors.accent,
    fontSize: 15,
  },
});
