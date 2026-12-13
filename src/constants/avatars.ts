import type { AvatarPreset } from "@/types/api";

// Ті самі готові аватари й кольори, що на сайті (lib/avatar-presets.ts).
// Назви для читачів екрана — у словниках i18n (profile.avatars)
export const AVATAR_PRESETS: Record<
  AvatarPreset,
  { emoji: string; color: string }
> = {
  cat: { emoji: "🐱", color: "#f59e0b" },
  dog: { emoji: "🐶", color: "#3b82f6" },
  bird: { emoji: "🐦", color: "#10b981" },
  fish: { emoji: "🐟", color: "#06b6d4" },
  rabbit: { emoji: "🐰", color: "#ec4899" },
  squirrel: { emoji: "🐿️", color: "#f97316" },
  turtle: { emoji: "🐢", color: "#84cc16" },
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
