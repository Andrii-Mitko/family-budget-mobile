import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { GroupIcon } from "@/components/group-icon";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useRestoreCategory, useRestoreGroup } from "@/hooks/use-categories";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { useSettings } from "@/hooks/use-settings";
import { useI18n } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import type { SettingsCategory, SettingsGroup } from "@/types/api";

// Розділи й категорії сім'ї; змінюють власник і керуючі
export default function CategoriesScreen() {
  const { t } = useI18n();

  const router = useRouter();
  const { data, error, isPending, refetch } = useSettings();
  const pullRefresh = usePullRefresh(refetch);
  const restoreGroup = useRestoreGroup();
  const restoreCategory = useRestoreCategory();

  const onRestoreError = (restoreError: Error) =>
    Alert.alert(t.categories.restoreFailed, getErrorMessage(restoreError));

  const openGroup = (group?: SettingsGroup) =>
    router.push({
      pathname: "/group-form",
      params: group
        ? {
            mode: "edit",
            id: group.id,
            name: group.name,
            icon: group.icon ?? "",
            isUsed: group.isUsed ? "1" : "",
          }
        : { mode: "add" },
    });

  const openCategory = (group: SettingsGroup, category?: SettingsCategory) =>
    router.push({
      pathname: "/category-form",
      params: {
        mode: category ? "edit" : "add",
        groupId: group.id,
        groupName: group.name,
        id: category?.id ?? "",
        name: category?.name ?? "",
        isUsed: category?.isUsed ? "1" : "",
      },
    });

  const isRestoring = restoreGroup.isPending || restoreCategory.isPending;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl {...pullRefresh} tintColor={colors.accent} />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {data && (
        <>
          <Button title={t.categories.newGroup} onPress={() => openGroup()} />

          <Text style={styles.hint}>{t.categories.hint}</Text>
        </>
      )}

      {data && data.groups.length === 0 && (
        <Text style={styles.empty}>{t.categories.empty}</Text>
      )}

      {data?.groups.map((group) => (
        <View
          key={group.id}
          style={[styles.card, group.isHidden && styles.cardHidden]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => openGroup(group)}
            disabled={group.isHidden}
            style={({ pressed }) => [
              styles.groupRow,
              pressed && styles.pressed,
            ]}
          >
            <GroupIcon
              icon={group.icon}
              size={20}
              color={group.isHidden ? colors.textMuted : colors.accent}
            />
            <Text
              style={[styles.groupName, group.isHidden && styles.hiddenText]}
              numberOfLines={1}
            >
              {group.name}
            </Text>
            {group.isHidden ? (
              <Text
                style={styles.restore}
                accessibilityRole="button"
                disabled={isRestoring}
                onPress={() =>
                  restoreGroup.mutate(group.id, { onError: onRestoreError })
                }
              >
                {t.common.restore}
              </Text>
            ) : (
              <Text style={styles.chevron}>›</Text>
            )}
          </Pressable>

          {group.categories.map((category) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              onPress={() => openCategory(group, category)}
              disabled={category.isHidden}
              style={({ pressed }) => [
                styles.categoryRow,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.categoryName,
                  category.isHidden && styles.hiddenText,
                ]}
                numberOfLines={1}
              >
                {category.name}
              </Text>
              {category.isHidden ? (
                <Text
                  style={styles.restore}
                  accessibilityRole="button"
                  disabled={isRestoring}
                  onPress={() =>
                    restoreCategory.mutate(category.id, {
                      onError: onRestoreError,
                    })
                  }
                >
                  {t.common.restore}
                </Text>
              ) : (
                <Text style={styles.chevron}>›</Text>
              )}
            </Pressable>
          ))}

          {!group.isHidden && (
            <Text
              style={styles.addCategory}
              accessibilityRole="button"
              onPress={() => openCategory(group)}
            >
              {t.categories.addCategory}
            </Text>
          )}
        </View>
      ))}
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
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 16,
    gap: 4,
  },
  cardHidden: {
    opacity: 0.7,
  },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 4,
  },
  groupName: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  categoryName: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
  },
  hiddenText: {
    color: colors.textMuted,
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 20,
  },
  restore: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: "600",
  },
  addCategory: {
    color: colors.accent,
    fontSize: 15,
    paddingTop: 8,
  },
  pressed: {
    opacity: 0.6,
  },
});
