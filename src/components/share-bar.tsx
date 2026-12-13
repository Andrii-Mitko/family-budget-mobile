import { StyleSheet, View } from "react-native";
import { colors, radius } from "@/constants/theme";

type ShareBarProps = {
  segments: { id: string; amount: number; color: string }[];
};

// Одна смуга з частками розділів: видно, що забирає найбільше
export function ShareBar({ segments }: ShareBarProps) {
  const visible = segments.filter((segment) => segment.amount > 0);

  if (visible.length === 0) {
    return null;
  }

  return (
    <View style={styles.bar}>
      {visible.map((segment) => (
        <View
          key={segment.id}
          style={{ flex: segment.amount, backgroundColor: segment.color }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    height: 14,
    borderRadius: radius.md,
    overflow: "hidden",
    gap: 2,
    backgroundColor: colors.surfaceSecondary,
  },
});
