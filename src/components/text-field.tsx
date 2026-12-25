import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { colors, radius } from "@/constants/theme";

type TextFieldProps = TextInputProps & {
  // Текст помилки під полем
  error?: string;
  // Колір рамки активного поля: розділу чи доходів, як у статистиці
  tone?: string;
};

// Поле вводу у стилі застосунку з місцем для помилки
export function TextField({
  error,
  tone = colors.accent,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      <TextInput
        style={[
          styles.input,
          style,
          isFocused && { borderColor: tone },
          error && styles.inputError,
        ]}
        placeholderTextColor={colors.textMuted}
        cursorColor={tone}
        selectionColor={tone}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        {...inputProps}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 4,
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 16,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
});
