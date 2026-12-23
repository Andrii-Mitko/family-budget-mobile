import type { AvatarPreset } from "@/types/api";

// Ті самі готові аватари й кольори, що на сайті (lib/avatar-presets.ts).
// Назви для читачів екрана — у словниках i18n (profile.avatars)
export const AVATAR_PRESETS: Record<
  AvatarPreset,
  { emoji: string; color: string }
> = {
  cat: { emoji: "🐱", color: "#c8a27c" },
  dog: { emoji: "🐶", color: "#8fa6c1" },
  bird: { emoji: "🐦", color: "#9db89a" },
  fish: { emoji: "🐟", color: "#86b5b0" },
  rabbit: { emoji: "🐰", color: "#c9a0a0" },
  squirrel: { emoji: "🐿️", color: "#d4c4a0" },
  turtle: { emoji: "🐢", color: "#a79cc0" },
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
