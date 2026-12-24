import { router, Stack, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
import { CategoryGrid } from "@/components/category-grid";
import { colors, screenBackground } from "@/constants/theme";
import { useTodayExpenses } from "@/hooks/use-expenses";
import { getVisibleGroups, withSectionColors } from "@/lib/expense-groups";
import { useI18n } from "@/i18n";

// Другий крок: категорії вибраного розділу
export default function ExpenseCategoriesScreen() {
  const { t } = useI18n();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { data, isPending } = useTodayExpenses();

  const groups = data ? getVisibleGroups(withSectionColors(data.groups)) : [];
  const group = groups.find((item) => item.id === groupId);

  return (
    <>
      <Stack.Screen
        options={{
          title: group?.name ?? "",
        }}
      />

      <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
        {isPending && <ActivityIndicator color={colors.accent} />}

        {data && !group && (
          <Text style={styles.empty}>{t.expenses.groupMissing}</Text>
        )}

        {group && (
          <CategoryGrid
            categories={group.categories}
            color={group.color}
            onSelect={(category) =>
              router.push({
                pathname: "/expenses/add",
                params: { categoryId: category.id },
              })
            }
          />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 12,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
});
