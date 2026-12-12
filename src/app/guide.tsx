import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Section } from "@/components/section";
import { colors } from "@/constants/theme";
import { GUIDE_LEAD, GUIDE_SECTIONS } from "@/constants/guide";

export default function GuideScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.lead}>{GUIDE_LEAD}</Text>

      {GUIDE_SECTIONS.map((section) => (
        <Section
          key={section.title}
          title={section.title}
          description={section.intro}
        >
          {section.steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <Text style={styles.number}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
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
  lead: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  step: {
    flexDirection: "row",
    gap: 10,
  },
  number: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surfaceSecondary,
    color: colors.accent,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 22,
    overflow: "hidden",
  },
  stepText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
});
