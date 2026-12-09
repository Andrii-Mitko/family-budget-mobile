// "125,50" → 125.5; порожнє, нуль чи нечислове → null
export function parseAmount(input: string): number | null {
  const normalized = input.replace(/\s/g, "").replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const value = Number(normalized);

  return value > 0 ? value : null;
}
