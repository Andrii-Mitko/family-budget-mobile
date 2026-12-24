import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { TextField } from "@/components/text-field";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useRemoveMember } from "@/hooks/use-members";
import { useDeleteAccount, useMe } from "@/hooks/use-profile";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import { disableBiometricLogin } from "@/lib/biometric-login";
import { getErrorMessage } from "@/lib/errors";
import { exportCsv } from "@/lib/export";
import type { MemberRole, SettingsMember } from "@/types/api";

// self — свій акаунт (у глави — уся сім'я), other — акаунт іншого учасника
type Mode = "self" | "other";

// Кого може видалити: глава — будь-кого, крім себе; керуючий — лише членів сім'ї.
// Сервер перевіряє те саме
const canRemove = (actor: MemberRole, target: MemberRole): boolean =>
  actor === "owner"
    ? target !== "owner"
    : actor === "admin" && target === "member";

type RadioRowProps = {
  title: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
};

function RadioRow({ title, hint, selected, onPress }: RadioRowProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.optionSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>{title}</Text>
        {hint && <Text style={styles.optionHint}>{hint}</Text>}
      </View>
    </Pressable>
  );
}

// Видалення в чотири бар'єри: галочка, слово-підтвердження, пароль
// (його перевіряє сервер, з лімітом спроб) і останнє вікно з попередженням
export default function DeleteAccountScreen() {
  const { t } = useI18n();

  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const role = me?.role ?? "member";
  const canManage = role !== "member";
  // Список учасників приходить лише власнику й керуючим
  const { data: settings } = useSettings();
  const deleteAccount = useDeleteAccount();
  const removeMember = useRemoveMember();

  const [mode, setMode] = useState<Mode>("self");
  const [target, setTarget] = useState<SettingsMember | null>(null);
  const [isUnderstood, setIsUnderstood] = useState(false);
  const [word, setWord] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const isOwner = role === "owner";
  const isOther = mode === "other";
  const confirmWord = t.deleteAccount.confirmWord;
  const selfTitle = isOwner ? t.profile.deleteFamily : t.profile.deleteAccount;

  const candidates = (settings?.members ?? []).filter((member) =>
    canRemove(role, member.role),
  );

  const isWordCorrect = word.trim() === confirmWord;
  const isReady =
    isUnderstood &&
    isWordCorrect &&
    password.length > 0 &&
    (!isOther || target !== null);

  // Нова ціль — нова згода: галочку й слово треба підтвердити ще раз
  const resetSteps = () => {
    setIsUnderstood(false);
    setWord("");
    setError(null);
  };

  const selectMode = (next: Mode) => {
    setMode(next);
    setTarget(null);
    resetSteps();
  };

  const selectTarget = (member: SettingsMember) => {
    setTarget(member);
    resetSteps();
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await exportCsv();
    } catch (exportError) {
      Alert.alert(t.deleteAccount.exportFailed, getErrorMessage(exportError));
    } finally {
      setIsExporting(false);
    }
  };

  const onError = (mutationError: Error) =>
    setError(getErrorMessage(mutationError));

  const submitSelf = () =>
    deleteAccount.mutate(password, {
      onSuccess: async () => {
        // Сесію на сервері вже видалено; прибираємо її, кеш і збережений
        // для відбитка пароль, і застосунок сам перейде на екран входу
        await authClient.signOut().catch(() => undefined);
        await disableBiometricLogin();
        queryClient.clear();
      },
      onError,
    });

  const submitOther = (member: SettingsMember) =>
    removeMember.mutate(
      { id: member.id, password },
      {
        onSuccess: () => {
          Alert.alert(t.deleteAccount.otherDeleted(member.displayName));
          setTarget(null);
          setPassword("");
          resetSteps();
        },
        onError,
      },
    );

  const handleDelete = () => {
    if (!isReady) {
      return;
    }

    setError(null);

    // Останнє вікно: дію не можна скасувати
    if (isOther && target) {
      Alert.alert(
        t.deleteAccount.otherFinalTitle(target.displayName),
        t.deleteAccount.otherFinal(target.displayName),
        [
          { text: t.common.cancel, style: "cancel" },
          {
            text: t.common.delete,
            style: "destructive",
            onPress: () => submitOther(target),
          },
        ],
      );
      return;
    }

    Alert.alert(
      `${selfTitle}?`,
      isOwner ? t.deleteAccount.finalOwner : t.deleteAccount.finalMember,
      [
        { text: t.common.cancel, style: "cancel" },
        { text: selfTitle, style: "destructive", onPress: submitSelf },
      ],
    );
  };

  const warningTitle =
    isOther && target
      ? t.deleteAccount.otherTitle(target.displayName)
      : isOwner
        ? t.deleteAccount.ownerTitle
        : t.deleteAccount.memberTitle;

  const warningItems =
    isOther && target
      ? t.deleteAccount.otherItems(target.displayName)
      : isOwner
        ? t.deleteAccount.ownerItems
        : t.deleteAccount.memberItems;

  const warningNote =
    isOther && target
      ? t.deleteAccount.otherKeeps
      : isOwner
        ? null
        : t.deleteAccount.memberKeeps;

  const statusLabel = (member: SettingsMember): string =>
    member.status === "pending"
      ? ` · ${t.deleteAccount.statusPending}`
      : member.status === "rejected"
        ? ` · ${t.deleteAccount.statusRejected}`
        : "";

  const showSteps = !isOther || target !== null;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {canManage && (
          <View style={styles.step}>
            <Text style={styles.stepTitle}>{t.deleteAccount.chooseTitle}</Text>
            <RadioRow
              title={
                isOwner ? t.deleteAccount.modeFamily : t.deleteAccount.modeSelf
              }
              hint={
                isOwner
                  ? t.deleteAccount.modeFamilyHint
                  : t.deleteAccount.modeSelfHint
              }
              selected={mode === "self"}
              onPress={() => selectMode("self")}
            />
            <RadioRow
              title={t.deleteAccount.modeOther}
              hint={
                isOwner
                  ? t.deleteAccount.modeOtherHintOwner
                  : t.deleteAccount.modeOtherHintAdmin
              }
              selected={isOther}
              onPress={() => selectMode("other")}
            />
          </View>
        )}

        {isOther && (
          <View style={styles.step}>
            <Text style={styles.stepTitle}>{t.deleteAccount.chooseMember}</Text>
            {candidates.length === 0 && (
              <Text style={styles.hint}>{t.deleteAccount.noMembers}</Text>
            )}
            {candidates.map((member) => (
              <RadioRow
                key={member.id}
                title={member.displayName}
                hint={`${t.common.roles[member.role]}${statusLabel(member)}`}
                selected={target?.id === member.id}
                onPress={() => selectTarget(member)}
              />
            ))}
          </View>
        )}

        {showSteps && (
          <>
            <View style={styles.warning}>
              <View style={styles.warningHeader}>
                <SymbolView
                  name={{ ios: "exclamationmark.triangle", android: "warning" }}
                  tintColor={colors.danger}
                  size={18}
                />
                <Text style={styles.warningTitle}>{warningTitle}</Text>
              </View>
              {warningItems.map((item) => (
                <Text key={item} style={styles.warningItem}>
                  • {item}
                </Text>
              ))}
              {warningNote && (
                <Text style={styles.warningNote}>{warningNote}</Text>
              )}
              <Text style={styles.warningStrong}>
                {t.deleteAccount.irreversible}
              </Text>
            </View>

            {!isOther && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {t.deleteAccount.exportTitle}
                </Text>
                <Text style={styles.hint}>{t.deleteAccount.exportHint}</Text>
                <Button
                  title={t.deleteAccount.exportButton}
                  variant="secondary"
                  onPress={() => void handleExport()}
                  loading={isExporting}
                />
              </View>
            )}

            <View style={styles.step}>
              <Text style={styles.stepTitle}>
                {t.deleteAccount.understandStep}
              </Text>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isUnderstood }}
                onPress={() => setIsUnderstood((value) => !value)}
                style={({ pressed }) => [
                  styles.checkRow,
                  pressed && styles.pressed,
                ]}
              >
                <Checkbox state={isUnderstood ? "all" : "none"} />
                <Text style={styles.checkText}>
                  {t.deleteAccount.understand}
                </Text>
              </Pressable>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepTitle}>
                {t.deleteAccount.wordStep(confirmWord)}
              </Text>
              <TextField
                placeholder={confirmWord}
                value={word}
                onChangeText={setWord}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                error={
                  word.trim() && !isWordCorrect
                    ? t.deleteAccount.wordMismatch(confirmWord)
                    : undefined
                }
              />
            </View>

            <View style={styles.step}>
              <Text style={styles.stepTitle}>
                {t.deleteAccount.passwordStep}
              </Text>
              <TextField
                placeholder={t.deleteAccount.passwordPlaceholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
                textContentType="password"
                error={error ?? undefined}
                onSubmitEditing={handleDelete}
              />
            </View>

            <Button
              title={
                isOther && target
                  ? t.deleteAccount.otherButton(target.displayName)
                  : t.deleteAccount.forever(selfTitle)
              }
              variant="danger"
              onPress={handleDelete}
              loading={deleteAccount.isPending || removeMember.isPending}
              disabled={!isReady}
            />

            {!isReady && (
              <Text style={styles.disabledHint}>
                {t.deleteAccount.disabledHint}
              </Text>
            )}
          </>
        )}

        {isOther && !target && candidates.length > 0 && (
          <Text style={styles.disabledHint}>
            {t.deleteAccount.chooseMemberFirst}
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
  },
  optionSelected: {
    borderColor: colors.danger,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: colors.danger,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  optionHint: {
    color: colors.textMuted,
    fontSize: 13,
  },
  warning: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: `${colors.danger}14`,
    padding: 16,
    gap: 6,
  },
  warningHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  warningTitle: {
    flexShrink: 1,
    color: colors.danger,
    fontSize: 17,
    fontWeight: "700",
  },
  warningItem: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  warningNote: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  warningStrong: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 6,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  step: {
    gap: 8,
  },
  stepTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
  },
  checkText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
  pressed: {
    opacity: 0.7,
  },
  disabledHint: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: "center",
  },
});
