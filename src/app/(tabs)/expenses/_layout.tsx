import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Toast } from "@/components/toast";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";

// Додавання витрати по кроках: розділ → категорія → сума
export default function ExpensesLayout() {
  const { t } = useI18n();

  return (
    <View style={styles.flex}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: t.tabs.expensesHeader }} />
      </Stack>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
