// Кольори розділів: та сама палітра й та сама логіка, що на сайті (lib/group-colors.ts)
export const STAT_COLORS = [
  "#9a7bff",
  "#22d3ee",
  "#f472b6",
  "#fb923c",
  "#fbbf24",
  "#2ee6a8",
  "#ff6b8b",
  "#60a5fa",
];

export const OTHER_COLOR = "#747ea6";

// Постійні витрати: окремий колір, якого немає в розділів
export const FIXED_COLOR = "#a3acd0";

// Доходи в статистиці: підсумок і графік зелені
export const INCOME_COLOR = "#2ee6a8";

// Колір рядка за його місцем у списку (доходи); після восьмого — сірий
export const getStatColor = (index: number): string =>
  STAT_COLORS[index] ?? OTHER_COLOR;

type ColoredGroup = { id: string; isHidden?: boolean };

// Сталий колір кожного розділу, як getSectionColors на сайті: за місцем серед
// видимих розділів за абеткою, приховані — після них, після восьмого — по колу.
// Той самий колір на плитках «Додати витрату» й у статистиці
export function getSectionColors(
  groups: ColoredGroup[],
): Record<string, string> {
  const ordered = [
    ...groups.filter((group) => !group.isHidden),
    ...groups.filter((group) => group.isHidden),
  ];

  return Object.fromEntries(
    ordered.map((group, index) => [
      group.id,
      STAT_COLORS[index % STAT_COLORS.length] ?? OTHER_COLOR,
    ]),
  );
}
