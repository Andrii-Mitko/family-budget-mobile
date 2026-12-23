import type { SymbolViewProps } from "expo-symbols";

// Ті самі іконки, що на сайті (src/lib/group-icons.ts): сервер приймає лише їх.
// У базі лишаються емодзі, а показуємо строгі системні іконки
export const GROUP_ICONS = [
  "🚗",
  "🛒",
  "🏠",
  "💊",
  "👕",
  "🚌",
  "🎓",
  "🎮",
  "🍕",
  "🐾",
  "🐟",
  "💡",
  "🎁",
  "🧴",
  "🔧",
  "📱",
  "💰",
] as const;

export type GroupIconKey = (typeof GROUP_ICONS)[number];

export type SymbolName = SymbolViewProps["name"];

// SF Symbols на iPhone, Material Symbols на Android
const GROUP_SYMBOLS: Record<GroupIconKey, SymbolName> = {
  "🚗": { ios: "car", android: "directions_car" },
  "🛒": { ios: "cart", android: "shopping_cart" },
  "🏠": { ios: "house", android: "home" },
  "💊": { ios: "pills", android: "medication" },
  "👕": { ios: "tshirt", android: "checkroom" },
  "🚌": { ios: "bus", android: "directions_bus" },
  "🎓": { ios: "graduationcap", android: "school" },
  "🎮": { ios: "gamecontroller", android: "sports_esports" },
  "🍕": { ios: "fork.knife", android: "restaurant" },
  "🐾": { ios: "pawprint", android: "pets" },
  "🐟": { ios: "fish", android: "set_meal" },
  "💡": { ios: "lightbulb", android: "lightbulb" },
  "🎁": { ios: "gift", android: "redeem" },
  "🧴": { ios: "drop", android: "soap" },
  "🔧": { ios: "wrench.and.screwdriver", android: "build" },
  "📱": { ios: "iphone", android: "smartphone" },
  "💰": { ios: "banknote", android: "account_balance_wallet" },
};

const FOLDER: SymbolName = { ios: "folder", android: "folder" };

const isGroupIconKey = (icon: string): icon is GroupIconKey =>
  icon in GROUP_SYMBOLS;

// Іконка розділу; без іконки або з невідомою — тека
export const getGroupSymbol = (icon: string | null | undefined): SymbolName =>
  icon && isGroupIconKey(icon) ? GROUP_SYMBOLS[icon] : FOLDER;
