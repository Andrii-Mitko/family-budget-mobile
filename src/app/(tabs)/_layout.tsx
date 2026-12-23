import { Tabs } from "expo-router";
import { TabIcon } from "@/components/tab-icon";
import { colors } from "@/constants/theme";
import { useI18n } from "@/i18n";

// Нижня навігація, як BottomNav у вебі
export default function TabsLayout() {
  const { t } = useI18n();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.home,
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "house.fill", android: "home" }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: t.tabs.expenses,
          headerShown: false,
          popToTopOnBlur: true,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "plus.circle.fill", android: "add_circle" }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="income"
        options={{
          title: t.tabs.income,
          headerTitle: t.tabs.incomeHeader,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "banknote.fill", android: "payments" }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="month"
        options={{
          title: t.tabs.month,
          headerTitle: t.tabs.monthHeader,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "calendar", android: "calendar_month" }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: t.tabs.menu,
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "line.3.horizontal", android: "menu" }}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
