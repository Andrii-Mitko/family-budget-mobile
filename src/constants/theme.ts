// Кольори й радіуси з tokens.css вебу, щоб застосунок виглядав так само:
// темно-синій фон, картки й текст, акцент — шампанське
export const colors = {
  background: "#0c0f1d",
  surface: "#161a33",
  surfaceSecondary: "#20254a",
  text: "#f5f6ff",
  textSecondary: "#a3acd0",
  textMuted: "#747ea6",
  accent: "#d4c4a0",
  // Текст і значки на шампанському та інших світлих заливках, --color-on-accent на сайті
  onAccent: "#17140f",
  // Доходи й позитивні суми, --color-positive на сайті
  positive: "#2ee6a8",
  // Другий акцент, --color-accent-secondary на сайті
  info: "#22d3ee",
  border: "#2f3566",
  danger: "#f87171",
} as const;

// Фон екрана з фіолетовими відблисками, як --gradient-page на сайті, але яскравіше:
// на телефоні слабкі відблиски майже не видно. Головний відблиск — у верхній
// третині екрана, щоб угорі не було різкої межі з шапкою.
// Градієнти малює сам React Native, тож новий APK для цього не потрібен
export const screenBackground = {
  backgroundColor: colors.background,
  backgroundImage:
    "radial-gradient(ellipse 110% 45% at 20% 35%, rgba(154, 123, 255, 0.50) 0%, rgba(154, 123, 255, 0.20) 45%, transparent 80%), " +
    "radial-gradient(ellipse 85% 35% at 100% 62%, rgba(192, 132, 252, 0.32) 0%, transparent 80%), " +
    "radial-gradient(ellipse 95% 40% at 0% 100%, rgba(99, 102, 241, 0.40) 0%, transparent 80%)",
} as const;

export const radius = {
  md: 12,
  lg: 18,
  xl: 24,
} as const;
