#!/usr/bin/env bash
# Оновлення застосунку лише після перевірок типів, коду й тестів.
# Запуск: bash scripts/publish-update.sh "Що змінилось"
set -euo pipefail
cd "$(dirname "$0")/.."

message="${1:?Вкажіть у лапках, що змінилось}"

echo "Перевіряю типи, код і тести..."
npx tsc --noEmit
npx expo lint
npx vitest run

npx eas-cli@latest update --channel preview --environment preview --message "$message"

# Без цих файлів звіт про збій показує лише стиснений код, без рядків.
# Токен беремо з .env.local, він не потрапляє в git
if grep -qs '^SENTRY_AUTH_TOKEN=' .env.local; then
  npx sentry-expo-upload-sourcemaps dist
else
  echo "Немає SENTRY_AUTH_TOKEN у .env.local: звіти про збої будуть без назв рядків"
fi
