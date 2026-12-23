import { useSyncExternalStore } from "react";
import { AccessibilityInfo, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";

let current: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const setMessage = (message: string | null) => {
  current = message;
  listeners.forEach((listener) => listener());
};

// Коротке повідомлення внизу екрана, зникає саме через 3 секунди
export function showToast(message: string) {
  setMessage(message);
  AccessibilityInfo.announceForAccessibility(message);

  clearTimeout(timer);
  timer = setTimeout(() => setMessage(null), 3000);
}

export function Toast() {
  // Третій аргумент — для серверного рендеру веб-версії: там повідомлень немає
  const message = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );

  if (!message) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 16,
    alignItems: "center",
  },
  toast: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
