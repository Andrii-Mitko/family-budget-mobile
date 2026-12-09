import { useQueryClient } from "@tanstack/react-query";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { colors, radius } from "@/constants/theme";
import { authClient } from "@/lib/auth-client";

export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const handleLogout = async () => {
    await authClient.signOut();
    // Дані попереднього акаунта не повинні з'явитися в наступного
    queryClient.clear();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Ім’я</Text>
        <Text style={styles.value}>{session?.user.name}</Text>
        <Text style={[styles.label, styles.spaced]}>Пошта</Text>
        <Text style={styles.value}>{session?.user.email}</Text>
      </View>

      <Text style={styles.hint}>
        Аватар, мову, експорт даних і налаштування сім’ї поки можна змінити на
        сайті.
      </Text>

      <Button title="Вийти" variant="secondary" onPress={handleLogout} />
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 4,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
  },
  spaced: {
    marginTop: 12,
  },
  value: {
    color: colors.text,
    fontSize: 17,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
