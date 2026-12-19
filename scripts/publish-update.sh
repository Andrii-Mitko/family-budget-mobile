#!/usr/bin/env bash
# Оновлення застосунку лише після перевірок типів, коду й тестів.
# Усім:             bash scripts/publish-update.sh "Що змінилось"
# Лише тестовому:   bash scripts/publish-update.sh "Що змінилось" tester
set -euo pipefail
cd "$(dirname "$0")/.."

message="${1:?Вкажіть у лапках, що змінилось}"
channel="${2:-preview}"

echo "Перевіряю типи, код і тести..."
npx tsc --noEmit
npx expo lint
npx vitest run

npx eas-cli@latest update --channel "$channel" --environment preview --message "$message"
