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
