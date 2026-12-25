// Стандартні налаштування Expo плюс мітки, за якими Sentry знаходить рядок
// коду у звіті про збій (див. scripts/publish-update.sh)
const { getSentryExpoConfig } = require("@sentry/react-native/metro");

module.exports = getSentryExpoConfig(__dirname);
