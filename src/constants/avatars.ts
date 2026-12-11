import type { AvatarPreset } from "@/types/api";

// Ті самі готові аватари й кольори, що на сайті (lib/avatar-presets.ts)
export const AVATAR_PRESETS: Record<
  AvatarPreset,
  { emoji: string; color: string; label: string }
> = {
  cat: { emoji: "🐱", color: "#f59e0b", label: "Кіт" },
  dog: { emoji: "🐶", color: "#3b82f6", label: "Пес" },
  bird: { emoji: "🐦", color: "#10b981", label: "Пташка" },
  fish: { emoji: "🐟", color: "#06b6d4", label: "Рибка" },
  rabbit: { emoji: "🐰", color: "#ec4899", label: "Кролик" },
  squirrel: { emoji: "🐿️", color: "#f97316", label: "Білка" },
  turtle: { emoji: "🐢", color: "#84cc16", label: "Черепаха" },
};

export const AVATAR_PRESET_KEYS = Object.keys(AVATAR_PRESETS) as AvatarPreset[];

const PRESET_PREFIX = "preset:";

// "preset:cat" → "cat"; фото чи порожнє значення → null
export function parsePreset(
  value: string | null | undefined,
): AvatarPreset | null {
  if (!value?.startsWith(PRESET_PREFIX)) {
    return null;
  }

  const key = value.slice(PRESET_PREFIX.length);

  return key in AVATAR_PRESETS ? (key as AvatarPreset) : null;
}
