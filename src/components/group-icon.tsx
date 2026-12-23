import { SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";
import { getGroupSymbol } from "@/constants/group-icons";
import { colors } from "@/constants/theme";

type GroupIconProps = {
  // Емодзі розділу з бази або null
  icon: string | null;
  size?: number;
  color?: ColorValue;
};

// Строга системна іконка замість емодзі розділу
export function GroupIcon({
  icon,
  size = 22,
  color = colors.accent,
}: GroupIconProps) {
  return (
    <SymbolView name={getGroupSymbol(icon)} tintColor={color} size={size} />
  );
}
