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
if ! grep -qs '^SENTRY_AUTH_TOKEN=' .env.local; then
  echo "Немає SENTRY_AUTH_TOKEN у .env.local: звіти про збої будуть без назв рядків"
  exit 0
fi

# Шлях до самої програми: на Windows це .exe, і сам завантажувач його не знаходить
SENTRY_CLI_EXECUTABLE="$(node -p "require('@sentry/cli').SentryCli.getPath()")"
export SENTRY_CLI_EXECUTABLE

# Лише dist/_expo: там код для телефонів, а веб-версію ми не публікуємо
if npx sentry-expo-upload-sourcemaps dist/_expo; then
  echo "Готово: оновлення опубліковано, назви рядків для звітів завантажено"
else
  echo "Оновлення опубліковано, але назви рядків для звітів не завантажились"
  exit 1
fi
