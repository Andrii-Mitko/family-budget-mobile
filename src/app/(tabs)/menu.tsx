import { useQueryClient } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import * as Updates from "expo-updates";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ActionRow } from "@/components/action-row";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useHome } from "@/hooks/use-home";
import { useMe } from "@/hooks/use-profile";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/errors";
import { exportCsv } from "@/lib/export";
import { sendTestReport } from "@/lib/sentry";
import { getIntlLocale, getMessages, useI18n } from "@/i18n";

// Яка версія JS-коду зараз працює: вбудована в APK чи завантажене оновлення
function getVersionLabel(): string {
  const { menu } = getMessages();
  const runtime = Updates.runtimeVersion?.slice(0, 8) ?? "dev";

  if (Updates.isEmbeddedLaunch || !Updates.createdAt) {
    return menu.version(runtime);
  }

  const date = Updates.createdAt.toLocaleString(getIntlLocale(), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return menu.versionUpdated(runtime, date);
}

export default function MenuScreen() {
  const { t } = useI18n();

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
      Alert.alert(t.menu.exportFailed, getErrorMessage(error));
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    // Дані попереднього акаунта не повинні з'явитися в наступного
    queryClient.clear();
  };

  const handleTestReport = async () => {
    const isSent = await sendTestReport();

    Alert.alert(isSent ? t.menu.testReportSent : t.menu.testReportOff);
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
            {t.common.roles[me.role]} · {session?.user.email}
          </Text>
        </View>
      </Pressable>

      <View style={styles.list}>
        {isOwner && (
          <ActionRow
            title={t.menu.budget}
            description={t.menu.budgetHint}
            icon={{ ios: "repeat", android: "repeat" }}
            onPress={open("/budget")}
          />
        )}

        {isAdmin && (
          <ActionRow
            title={t.menu.categories}
            description={t.menu.categoriesHint}
            icon={{ ios: "square.grid.2x2", android: "category" }}
            onPress={open("/categories")}
          />
        )}

        {isOwner && (
          <ActionRow
            title={t.menu.previousMonth}
            description={t.menu.previousMonthHint}
            icon={{ ios: "clock.arrow.circlepath", android: "history" }}
            onPress={open("/previous-month")}
          />
        )}

        {isAdmin && (
          <ActionRow
            title={t.menu.members}
            description={t.menu.membersHint}
            icon={{ ios: "person.2.fill", android: "group" }}
            badge={home?.pendingCount}
            onPress={open("/settings")}
          />
        )}

        <ActionRow
          title={t.menu.export}
          description={
            isOwner
              ? t.menu.exportOwner
              : isAdmin
                ? t.menu.exportAdmin
                : t.menu.exportMember
          }
          icon={{ ios: "square.and.arrow.down", android: "download" }}
          loading={isExporting}
          onPress={() => void handleExport()}
        />

        <ActionRow
          title={t.menu.guide}
          description={t.menu.guideHint}
          icon={{ ios: "questionmark.circle", android: "help" }}
          onPress={open("/guide")}
        />
      </View>

      <Button
        title={t.menu.logout}
        variant="secondary"
        onPress={handleLogout}
      />

      {/* Довге натискання надсилає тестовий звіт у Sentry */}
      <Pressable onLongPress={handleTestReport}>
        <Text style={styles.version}>{getVersionLabel()}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    ...screenBackground,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    ...screenBackground,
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
  pressed: {
    opacity: 0.6,
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemDescription: {
    color: colors.textMuted,
    fontSize: 13,
  },
  version: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
  },
});
