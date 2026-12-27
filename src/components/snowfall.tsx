import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const FLAKE_COUNT = 24;
// Далекі сніжинки падають повільно, ближчі швидше
const FALL_DURATIONS = [19_000, 15_000, 11_000];
const SWAY = 10;
const SWAY_STEPS = 12;
// Запас над екраном і під ним, щоб сніжинка не з'являлася раптово
const MARGIN = 16;

// Псевдовипадкове число 0–1 за номером: сніжинки розкидані, але однакові щоразу
const scatter = (index: number, step: number): number => (index * step) % 1;

const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, index) => {
  const layer = index % FALL_DURATIONS.length;
  const depth = (layer + scatter(index + 1, 0.7548777)) / FALL_DURATIONS.length;

  return {
    layer,
    left: scatter(index + 1, 0.618034),
    // Від 0,02 до 0,98: точка стрибка знизу вгору не збігається з краями циклу
    phase: 0.02 + scatter(index + 1, 0.5698403) * 0.96,
    size: 5 + depth * 7,
    opacity: 0.35 + depth * 0.45,
    waves: 2 + (index % 3),
  };
});

const SWAY_INPUT = Array.from(
  { length: SWAY_STEPS * 4 + 1 },
  (_, step) => step / (SWAY_STEPS * 4),
);

// Сніг поверх екрана. Три анімації на всі сніжинки, і рухає їх сам телефон,
// без участі JavaScript, тож прокрутка й натискання не сповільнюються
export function Snowfall() {
  const isReduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [layers] = useState(() =>
    FALL_DURATIONS.map(() => new Animated.Value(0)),
  );

  useEffect(() => {
    if (isReduced) {
      return;
    }

    const animations = layers.map((progress, layer) =>
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: FALL_DURATIONS[layer],
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
    );

    animations.forEach((animation) => animation.start());

    return () => animations.forEach((animation) => animation.stop());
  }, [isReduced, layers]);

  if (isReduced) {
    return null;
  }

  const top = -MARGIN;
  const bottom = height + MARGIN;

  return (
    <View
      style={styles.snow}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {FLAKES.map(({ layer, left, phase, size, opacity, waves }, index) => {
        const progress = layers[layer];
        // Кожна сніжинка стартує зі своєї висоти, а знизу повертається нагору
        const start = top + (bottom - top) * phase;

        return (
          <Animated.View
            key={index}
            style={[
              styles.flake,
              {
                left: left * width,
                width: size,
                height: size,
                opacity,
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1 - phase, 1 - phase + 0.0001, 1],
                      outputRange: [start, bottom, top, start],
                    }),
                  },
                  {
                    translateX: progress.interpolate({
                      inputRange: SWAY_INPUT,
                      outputRange: SWAY_INPUT.map(
                        (value) =>
                          SWAY *
                          Math.sin(2 * Math.PI * (value * waves + phase)),
                      ),
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  snow: {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    pointerEvents: "none",
  },
  flake: {
    position: "absolute",
    top: 0,
    // М'які краї: чітка крапка поруч із сумою схожа на кому в числі
    backgroundImage:
      "radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.55) 35%, transparent 70%)",
  },
});
