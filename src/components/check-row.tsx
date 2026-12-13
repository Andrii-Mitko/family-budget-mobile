import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Checkbox } from "@/components/checkbox";
import { colors } from "@/constants/theme";
import type { CheckState } from "@/lib/statistics";

type CheckRowProps = {
  label: string;
  state: CheckState;
  onToggle: () => void;
  // Підпис справа, наприклад "2 з 5"
  hint?: string;
  // Категорія всередині розділу
  nested?: boolean;
  // Приховані розділи й категорії: є в історії, але блідіші
  muted?: boolean;
  // Кнопка справа, наприклад розгорнути розділ
  accessory?: ReactNode;
};

export function CheckRow({
  label,
  state,
  onToggle,
  hint,
  nested = false,
  muted = false,
  accessory,
}: CheckRowProps) {
  return (
    <View style={[styles.row, nested && styles.nested]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: state === "some" ? "mixed" : state === "all",
        }}
        onPress={onToggle}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
      >
        <Checkbox state={state} />
        <Text
          style={[
            styles.label,
            nested && styles.labelNested,
            muted && styles.muted,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
      </Pressable>
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nested: {
    paddingLeft: 32,
  },
  toggle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  labelNested: {
    fontSize: 15,
    fontWeight: "400",
  },
  muted: {
    color: colors.textMuted,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
