#!/usr/bin/env bash
# Схеми відповідей сервера: src/lib/api-schema.ts однаковий на сайті й тут.
#
#   bash scripts/api-schema.sh        — скопіювати з сусідньої папки сайту
#   bash scripts/api-schema.sh check  — звірити з GitHub (робить CI)
set -euo pipefail
cd "$(dirname "$0")/.."

FILE="src/lib/api-schema.ts"
SITE="../family-budget/$FILE"
REPO="https://github.com/Andrii-Mitko/family-budget.git"

if [ "${1:-copy}" = "copy" ]; then
  cp "$SITE" "$FILE"
  echo "Готово: схеми скопійовано із сайту"
  exit 0
fi

REMOTE="$(mktemp -d)"
trap 'rm -rf "$REMOTE"' EXIT

# clone, а не завантаження файлу: файли GitHub віддає з кешу, до 5 хвилин старими.
# Репозиторій сайту закрили або GitHub не відповідає: це не помилка застосунку
if ! GIT_TERMINAL_PROMPT=0 git clone -q --depth 1 "$REPO" "$REMOTE" ||
  [ ! -f "$REMOTE/$FILE" ]; then
  echo "::warning::Схеми сайту недоступні, звірку пропущено"
  exit 0
fi

# Windows зберігає файли з іншими кінцями рядків, тому їх не порівнюємо
if ! diff -u --strip-trailing-cr "$FILE" "$REMOTE/$FILE"; then
  echo "::error::Схеми відповідей розійшлися із сайтом. Виконайте: bash scripts/api-schema.sh"
  exit 1
fi

echo "Схеми відповідей збігаються із сайтом"
