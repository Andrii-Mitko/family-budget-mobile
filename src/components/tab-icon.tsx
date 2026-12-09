import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";

type SymbolName = ComponentProps<typeof SymbolView>["name"];

type TabIconProps = {
  name: SymbolName;
  color: ColorValue;
  size?: number;
};

// Системні іконки: SF Symbols на iPhone, Material Symbols на Android
export function TabIcon({ name, color, size = 24 }: TabIconProps) {
  return <SymbolView name={name} tintColor={color} size={size} />;
}
