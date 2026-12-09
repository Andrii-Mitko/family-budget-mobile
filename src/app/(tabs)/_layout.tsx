import { Tabs } from "expo-router";
import { TabIcon } from "@/components/tab-icon";
import { colors } from "@/constants/theme";

// Нижня навігація, як BottomNav у вебі
export default function TabsLayout() {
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
          title: "Головна",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <TabIcon name={{ ios: "house.fill", android: "home" }} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: "Витрати",
          headerTitle: "Додати витрати",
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
          title: "Доходи",
          headerTitle: "Додати доходи",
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
          title: "Місяць",
          headerTitle: "Витрати за місяць",
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "calendar", android: "calendar_month" }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Профіль",
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: "person.crop.circle", android: "account_circle" }}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
