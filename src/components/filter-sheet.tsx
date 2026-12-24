import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { colors, screenBackground } from "@/constants/theme";
import { useI18n } from "@/i18n";

type FilterSheetProps = {
  title: string;
  // Скільки зараз обрано в чернетці; 0 — без фільтра
  selectedCount: number;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
  children: ReactNode;
};

// Вікно фільтра поверх екрана: список, "Скинути" й "Показати" внизу
export function FilterSheet({
  title,
  selectedCount,
  onClose,
  onReset,
  onApply,
  children,
}: FilterSheetProps) {
  const { t } = useI18n();

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.common.close}
            onPress={onClose}
            hitSlop={12}
          >
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>{children}</ScrollView>

        <View style={styles.footer}>
          <View style={styles.footerButton}>
            <Button
              title={t.filters.reset}
              variant="secondary"
              onPress={onReset}
              disabled={selectedCount === 0}
            />
          </View>
          <View style={styles.footerButton}>
            <Button
              title={
                selectedCount > 0
                  ? t.filters.show(selectedCount)
                  : t.filters.showAll
              }
              onPress={onApply}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    ...screenBackground,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  close: {
    color: colors.textSecondary,
    fontSize: 22,
  },
  list: {
    padding: 20,
    gap: 4,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerButton: {
    flex: 1,
  },
});
