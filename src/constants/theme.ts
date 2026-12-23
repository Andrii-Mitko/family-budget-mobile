// Кольори й радіуси з tokens.css вебу, щоб застосунок виглядав так само:
// чорний і шампанське, без яскравих кольорів
export const colors = {
  background: "#0b0b0c",
  surface: "#151517",
  surfaceSecondary: "#1c1c1f",
  text: "#f4f1ea",
  textSecondary: "#a8a399",
  textMuted: "#7b776e",
  accent: "#d4c4a0",
  // Текст і значки на шампанському та інших світлих заливках, --color-on-accent на сайті
  onAccent: "#17140f",
  // Доходи й позитивні суми, --color-positive на сайті
  positive: "#8cc7a1",
  // Другий акцент, --color-accent-secondary на сайті
  info: "#a9b4c2",
  border: "#29292d",
  danger: "#e38d88",
} as const;

export const radius = {
  md: 12,
  lg: 18,
  xl: 24,
} as const;
