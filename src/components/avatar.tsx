import { Image, StyleSheet, Text, View } from "react-native";
import { AVATAR_PRESETS, parsePreset } from "@/constants/avatars";
import { colors } from "@/constants/theme";

type AvatarProps = {
  name: string;
  // "preset:cat", URL фото або null
  avatar: string | null | undefined;
  size?: number;
};

// Готовий аватар, фото або перша літера імені — як компонент Avatar на сайті
export function Avatar({ name, avatar, size = 40 }: AvatarProps) {
  const preset = parsePreset(avatar);
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (preset) {
    return (
      <View
        style={[
          styles.base,
          circle,
          { backgroundColor: AVATAR_PRESETS[preset].color },
        ]}
      >
        <Text style={{ fontSize: Math.round(size * 0.55) }}>
          {AVATAR_PRESETS[preset].emoji}
        </Text>
      </View>
    );
  }

  if (avatar?.startsWith("http")) {
    return (
      <Image
        source={{ uri: avatar }}
        style={[circle, styles.photo]}
        accessibilityIgnoresInvertColors
      />
    );
  }

  return (
    <View style={[styles.base, circle, styles.letter]}>
      <Text style={[styles.letterText, { fontSize: Math.round(size * 0.45) }]}>
        {name.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    backgroundColor: colors.surfaceSecondary,
  },
  letter: {
    backgroundColor: colors.surfaceSecondary,
  },
  letterText: {
    color: colors.text,
    fontWeight: "700",
  },
});
