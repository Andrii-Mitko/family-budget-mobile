import { router, Stack, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radius } from "@/constants/theme";
import { useTodayExpenses } from "@/hooks/use-expenses";
import { getVisibleGroups, toRows } from "@/lib/expense-groups";
import { getStatColor } from "@/lib/statistics";
import { useI18n } from "@/i18n";

// Другий крок: категорії вибраного розділу
export default function ExpenseCategoriesScreen() {
  const { t } = useI18n();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { data, isPending } = useTodayExpenses();

  const groups = data ? getVisibleGroups(data.groups) : [];
  const groupIndex = groups.findIndex((group) => group.id === groupId);
  const group = groups[groupIndex];
  const color = getStatColor(Math.max(groupIndex, 0));

  return (
    <>
      <Stack.Screen
        options={{
          title: group
            ? [group.icon, group.name].filter(Boolean).join(" ")
            : "",
        }}
      />

      <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
        {isPending && <ActivityIndicator color={colors.accent} />}

        {data && !group && (
          <Text style={styles.empty}>{t.expenses.groupMissing}</Text>
        )}

        {group &&
          toRows(group.categories, 3).map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((category, cellIndex) => {
                if (!category) {
                  return (
                    <View key={`empty-${cellIndex}`} style={styles.cell} />
                  );
                }

                return (
                  <Pressable
                    key={category.id}
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/expenses/add",
                        params: { categoryId: category.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.cell,
                      styles.chip,
                      { borderColor: `${color}80` },
                      pressed && { backgroundColor: `${color}33` },
                    ]}
                  >
                    <Text style={styles.chipText} numberOfLines={2}>
                      {category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  chip: {
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  chipText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
});
