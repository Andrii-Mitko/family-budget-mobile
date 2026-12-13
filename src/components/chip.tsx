import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "@/constants/theme";

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  // Прихований розділ: є в історії, але блідіший
  muted?: boolean;
};

// Кнопка-фільтр, яку можна ввімкнути й вимкнути
export function Chip({ label, selected, onPress, muted = false }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        muted && !selected && styles.muted,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceSecondary,
  },
  muted: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  labelSelected: {
    color: colors.text,
    fontWeight: "600",
  },
});
