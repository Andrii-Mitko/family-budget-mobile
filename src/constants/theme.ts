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

export const radius = {
  md: 12,
  lg: 18,
  xl: 24,
} as const;
