import { StyleSheet, View } from "react-native";
import { Chip } from "@/components/chip";
import { LANGUAGES, useI18n } from "@/i18n";

// Перемикач мови застосунку: профіль і екрани входу
export function LanguageSwitch() {
  const { language, setLanguage } = useI18n();

  return (
    <View style={styles.row}>
      {LANGUAGES.map((item) => (
        <Chip
          key={item.id}
          label={item.label}
          selected={language === item.id}
          onPress={() => setLanguage(item.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});
