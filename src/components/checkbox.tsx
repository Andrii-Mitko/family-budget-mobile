import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/theme";
import type { CheckState } from "@/lib/statistics";

type CheckboxProps = {
  // some — обрано частину, наприклад кілька категорій розділу
  state: CheckState;
};

// Квадратик стану; натискання обробляє рядок, у якому він стоїть
export function Checkbox({ state }: CheckboxProps) {
  const isOn = state !== "none";

  return (
    <View style={[styles.box, isOn && styles.boxOn]}>
      {isOn && <Text style={styles.mark}>{state === "all" ? "✓" : "–"}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  mark: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 16,
  },
});
