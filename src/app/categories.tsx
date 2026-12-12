import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Section } from "@/components/section";
import { colors } from "@/constants/theme";
import { useSettings } from "@/hooks/use-settings";
import { getErrorMessage } from "@/lib/errors";

// Розділи й категорії сім'ї; поки перегляд, редагування додамо на етапі 4
export default function CategoriesScreen() {
  const { data, error, isPending, isRefetching, refetch } = useSettings();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={colors.accent}
        />
      }
    >
      {isPending && <ActivityIndicator color={colors.accent} />}

      {error && <Text style={styles.error}>{getErrorMessage(error)}</Text>}

      {data && (
        <Text style={styles.hint}>
          Поки що тут можна лише переглянути розділи. Додавати й змінювати їх
          можна на сайті, скоро це з’явиться і в застосунку.
        </Text>
      )}

      {data && data.groups.length === 0 && (
        <Text style={styles.empty}>Розділів ще немає.</Text>
      )}

      {data?.groups.map((group) => (
        <Section
          key={group.id}
          title={`${group.icon ? `${group.icon} ` : ""}${group.name}`}
          description={group.isHidden ? "Прихований" : undefined}
        >
          {group.categories.length === 0 && (
            <Text style={styles.muted}>Категорій немає</Text>
          )}
          {group.categories.map((category) => (
            <View key={category.id} style={styles.row}>
              <Text
                style={[styles.name, category.isHidden && styles.hidden]}
                numberOfLines={1}
              >
                {category.name}
              </Text>
              {category.isHidden && <Text style={styles.muted}>прихована</Text>}
            </View>
          ))}
        </Section>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    paddingVertical: 24,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 4,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
  },
  hidden: {
    color: colors.textMuted,
  },
  muted: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
