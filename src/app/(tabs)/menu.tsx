import { useQueryClient } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import * as Updates from "expo-updates";
import { useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius } from "@/constants/theme";
import { useHome } from "@/hooks/use-home";
import { useMe } from "@/hooks/use-profile";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";
import { exportCsv } from "@/lib/export";
import type { MemberRole } from "@/types/api";

const ROLE_LABEL: Record<MemberRole, string> = {
  owner: "Власник",
  admin: "Керуючий",
  member: "Учасник",
};

type MenuItemProps = {
  title: string;
  description: string;
  icon: ComponentProps<typeof TabIcon>["name"];
  // Число в кружечку, наприклад нові заявки
  badge?: number;
  // Дія виконується на місці, без переходу на екран
  loading?: boolean;
  onPress: () => void;
};

function MenuItem({
  title,
  description,
  icon,
  badge,
  loading,
  onPress,
}: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <View style={styles.itemIcon}>
        <TabIcon name={icon} color={colors.accent} />
      </View>
      <View style={styles.itemText}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.itemDescription}>{description}</Text>
      </View>
      {badge !== undefined && badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
      {loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <Text style={styles.chevron}>›</Text>
      )}
    </Pressable>
  );
}

// Яка версія JS-коду зараз працює: вбудована в APK чи завантажене оновлення
function getVersionLabel(): string {
  const runtime = Updates.runtimeVersion?.slice(0, 8) ?? "dev";

  if (Updates.isEmbeddedLaunch || !Updates.createdAt) {
    return `Версія ${runtime} · вбудована`;
  }

  const date = Updates.createdAt.toLocaleString("uk-UA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `Версія ${runtime} · оновлення від ${date}`;
}

export default function MenuScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const { data: me, isPending } = useMe();
  // Кількість нових заявок уже є в даних головного екрана
  const { data: home } = useHome();

  const isAdmin = me?.role === "owner" || me?.role === "admin";
  const isOwner = me?.role === "owner";

  const [isExporting, setIsExporting] = useState(false);

  const open = (href: Href) => () => router.push(href);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await exportCsv();
    } catch (error) {
      Alert.alert("Не вдалося експортувати дані", getErrorMessage(error));
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    // Дані попереднього акаунта не повинні з'явитися в наступного
    queryClient.clear();
  };

  if (isPending || !me) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Pressable
        accessibilityRole="button"
        onPress={open("/profile")}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <Avatar name={me.displayName} avatar={me.avatar} size={56} />
        <View style={styles.itemText}>
          <Text style={styles.name}>{me.displayName}</Text>
          <Text style={styles.itemDescription}>
            {ROLE_LABEL[me.role]} · {session?.user.email}
          </Text>
        </View>
      </Pressable>

      <View style={styles.list}>
        {isOwner && (
          <MenuItem
            title="Постійні доходи й витрати"
            description="Зарплата, аванс, квартплата, кредит"
            icon={{ ios: "repeat", android: "repeat" }}
            onPress={open("/budget")}
          />
        )}

        {isAdmin && (
          <MenuItem
            title="Розділи й категорії"
            description="Авто, Продукти, Здоров’я…"
            icon={{ ios: "square.grid.2x2", android: "category" }}
            onPress={open("/categories")}
          />
        )}

        {isOwner && (
          <MenuItem
            title="Минулий місяць"
            description="Виправити постійні статті, залишок перерахується"
            icon={{ ios: "clock.arrow.circlepath", android: "history" }}
            onPress={open("/previous-month")}
          />
        )}

        {isAdmin && (
          <MenuItem
            title="Учасники й запрошення"
            description="Заявки, ролі, код для приєднання"
            icon={{ ios: "person.2.fill", android: "group" }}
            badge={home?.pendingCount}
            onPress={open("/settings")}
          />
        )}

        <MenuItem
          title="Експорт даних"
          description={
            isOwner
              ? "Усі дані сім’ї у файл CSV для Excel"
              : isAdmin
                ? "Усі витрати сім’ї у файл CSV для Excel"
                : "Ваші витрати у файл CSV для Excel"
          }
          icon={{ ios: "square.and.arrow.down", android: "download" }}
          loading={isExporting}
          onPress={() => void handleExport()}
        />

        <MenuItem
          title="Інструкція"
          description="Як користуватися застосунком"
          icon={{ ios: "questionmark.circle", android: "help" }}
          onPress={open("/guide")}
        />
      </View>

      <Button title="Вийти" variant="secondary" onPress={handleLogout} />

      <Text style={styles.version}>{getVersionLabel()}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  itemDescription: {
    color: colors.textMuted,
    fontSize: 13,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
  },
  version: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
  },
});
