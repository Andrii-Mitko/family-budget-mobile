import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, radius } from "@/constants/theme";

type ButtonProps = {
  title: string;
  onPress: () => void;
  // danger — незворотні дії, наприклад видалення акаунта;
  // dangerOutline — вхід до такої дії: червона рамка без заливки
  variant?: "primary" | "secondary" | "danger" | "dangerOutline";
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  const isInactive = disabled || loading;
  // На суцільній заливці (шампанське, червоний) текст темний
  const isFilled = variant === "primary" || variant === "danger";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
      onPress={onPress}
      disabled={isInactive}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (pressed || loading) && styles.dimmed,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isFilled ? colors.onAccent : colors.text} />
      ) : (
        <Text
          style={[
            styles.title,
            isFilled && styles.titleFilled,
            variant === "dangerOutline" && styles.titleDanger,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  secondary: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  dangerOutline: {
    borderWidth: 1,
    borderColor: colors.danger,
  },
  dimmed: {
    opacity: 0.6,
  },
  // Неактивну кнопку видно одразу, щоб не тиснули марно
  disabled: {
    opacity: 0.35,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  titleFilled: {
    color: colors.onAccent,
  },
  titleDanger: {
    color: colors.danger,
  },
});
