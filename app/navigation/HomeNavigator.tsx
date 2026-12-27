import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import colors from "constants/colors";
import { HomeStackParamList } from "./routes";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import SettingsScreen from "app/features/settings";
import BalanceScreen from "app/features/balance/ui/BalanceTab/BalanceScreen";
import UpcomingPaymentsMonth from "app/features/upcomingPayments/ui/UpcomingPaymentsMonth";
import ManageUpcomingPaymentsButton from "app/features/upcomingPayments/ui/ManageUpcomingPaymentsButton";
import { useUpcomingAlertSummary } from "app/features/upcomingPayments/modules/useUpcomingAlertSummary";
import { useColors } from "app/theme/useThemedStyles";
import FloatingTabBar from "./FloatingTabBar";
import { useTranslation } from "react-i18next";

const Tab = createBottomTabNavigator<HomeStackParamList>();

const HomeNavigator = () => {
  const { t } = useTranslation();
  const { header } = useColors();
  const { missed } = useUpcomingAlertSummary();

  return (
    <Tab.Navigator
      initialRouteName='Balance'
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        animation: "shift",
        headerStyle: {
          backgroundColor: header,
        },
        headerTitleAlign: "center",
        headerTitleStyle: { color: colors.white },
      }}
    >
      <Tab.Screen
        name='Balance'
        component={BalanceScreen}
        options={{
          title: t("navigation.balanceTab"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? "wallet" : "wallet-outline"} size={size} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Tab.Screen
        name='Upcoming'
        component={UpcomingPaymentsMonth}
        options={{
          title: t("navigation.upcomingTitle"),
          tabBarLabel: t("navigation.upcomingTab"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? "calendar" : "calendar-outline"} size={size} color={color} />
          ),
          // Dot only; the banner already shows the count
          tabBarBadge: missed > 0 ? "" : undefined,
          tabBarAccessibilityLabel:
            missed > 0 ? t("upcomingPayment.tabWithMissedPayments") : undefined,
          headerRight: () => <ManageUpcomingPaymentsButton />,
        }}
      />
      <Tab.Screen
        name='Settings'
        component={SettingsScreen}
        options={{
          title: t("navigation.settings"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? "settings" : "settings-outline"} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default HomeNavigator;
