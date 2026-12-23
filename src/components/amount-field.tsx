import { useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";
import { colors, radius } from "@/constants/theme";
import { useI18n } from "@/i18n";

type AmountFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  autoFocus?: boolean;
};

// Велике поле суми: видно рамку, а підказка "0 ₴" зникає, щойно поле активне
export function AmountField({
  value,
  onChangeText,
  autoFocus = false,
}: AmountFieldProps) {
  const { t } = useI18n();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      style={[styles.box, isFocused && styles.boxFocused]}
    >
      <Text style={[styles.label, isFocused && styles.labelFocused]}>
        {t.common.amountLabel}
      </Text>
      <TextInput
        ref={inputRef}
        style={styles.input}
        placeholder={isFocused ? "" : "0 ₴"}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="decimal-pad"
        autoFocus={autoFocus}
        accessibilityLabel={t.common.amountLabel}
        cursorColor={colors.accent}
        selectionColor={colors.accent}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingTop: 10,
    paddingHorizontal: 14,
  },
  boxFocused: {
    borderColor: colors.accent,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
  },
  labelFocused: {
    color: colors.accent,
  },
  input: {
    color: colors.text,
    fontSize: 40,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 4,
    minHeight: 64,
  },
});
