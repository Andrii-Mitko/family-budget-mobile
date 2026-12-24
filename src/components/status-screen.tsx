import type { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { TabIcon } from "@/components/tab-icon";
import { colors, radius, screenBackground } from "@/constants/theme";

type StatusScreenProps = {
  icon: ComponentProps<typeof TabIcon>["name"];
  title: string;
  text: string;
  actionTitle: string;
  onAction: () => void;
};

// Картка посеред екрана, як сторінки помилок на сайті
export function StatusScreen({
  icon,
  title,
  text,
  actionTitle,
  onAction,
}: StatusScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.icon}>
          <TabIcon name={icon} color={colors.accent} size={40} />
        </View>

        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>

        <Text style={styles.text}>{text}</Text>

        <View style={styles.action}>
          <Button title={actionTitle} onPress={onAction} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    ...screenBackground,
  },
  card: {
    alignItems: "center",
    gap: 16,
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 40,
    backgroundColor: colors.surfaceSecondary,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  text: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
  },
  action: {
    alignSelf: "stretch",
    marginTop: 8,
  },
});
