import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import type { StatRow } from "@/types/api";

export type BreakdownRow = {
  id: string;
  label: string;
  amount: number;
  color: string;
  // Категорії розділу; якщо є, рядок розгортається
  children?: StatRow[];
  // Зміна до попереднього періоду: «▲ 12 %»
  change?: { text: string; tone: ChangeTone };
};

export type ChangeTone = "good" | "bad" | "neutral";

const toneColor: Record<ChangeTone, string> = {
  good: colors.positive,
  bad: colors.danger,
  neutral: colors.textMuted,
};

type BreakdownListProps = {
  rows: BreakdownRow[];
  total: number;
};

const percent = (amount: number, total: number): number =>
  total > 0 ? Math.round((amount / total) * 100) : 0;

// Список часток: колір як у смузі зверху, сума, відсоток; розділ розгортається в категорії
export function BreakdownList({ rows, total }: BreakdownListProps) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const max = Math.max(...rows.map((row) => row.amount), 0);

  const toggle = (id: string) =>
    setExpanded((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );

  return (
    <View style={styles.list}>
      {rows.map((row) => {
        const hasChildren = (row.children?.length ?? 0) > 0;
        const isOpen = expanded.includes(row.id);

        return (
          <View key={row.id} style={styles.item}>
            <Pressable
              accessibilityRole={hasChildren ? "button" : undefined}
              accessibilityState={
                hasChildren ? { expanded: isOpen } : undefined
              }
              disabled={!hasChildren}
              onPress={() => toggle(row.id)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.line}>
                <View style={[styles.dot, { backgroundColor: row.color }]} />
                <Text style={styles.label} numberOfLines={1}>
                  {row.label}
                </Text>
                {row.change && (
                  <Text
                    style={[
                      styles.change,
                      { color: toneColor[row.change.tone] },
                    ]}
                  >
                    {row.change.text}
                  </Text>
                )}
                <Text style={styles.amount}>{formatCurrency(row.amount)}</Text>
              </View>
              <View style={styles.line}>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${max > 0 ? (row.amount / max) * 100 : 0}%`,
                        backgroundColor: row.color,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.percent}>
                  {percent(row.amount, total)} %
                </Text>
                {hasChildren && (
                  <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
                )}
              </View>
            </Pressable>

            {isOpen &&
              row.children?.map((child) => (
                <View key={child.id} style={styles.child}>
                  <Text style={styles.childLabel} numberOfLines={1}>
                    {child.label}
                  </Text>
                  <Text style={styles.childAmount}>
                    {formatCurrency(child.amount)}
                  </Text>
                  <Text style={styles.childPercent}>
                    {percent(child.amount, row.amount)} %
                  </Text>
                </View>
              ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 6,
  },
  item: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingBottom: 8,
  },
  row: {
    gap: 6,
    paddingVertical: 6,
  },
  pressed: {
    opacity: 0.6,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  change: {
    fontSize: 12,
    fontWeight: "600",
  },
  amount: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: radius.md,
  },
  percent: {
    width: 44,
    color: colors.textMuted,
    fontSize: 13,
    textAlign: "right",
  },
  chevron: {
    width: 14,
    color: colors.textSecondary,
    fontSize: 13,
  },
  child: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    paddingLeft: 20,
  },
  childLabel: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 14,
  },
  childAmount: {
    color: colors.text,
    fontSize: 14,
  },
  childPercent: {
    width: 44,
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "right",
  },
});
