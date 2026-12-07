import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import colors from "constants/colors";
import { HomeStackParamList } from "./routes";
import { getTabBarDotBadge } from "./tabBarDotBadge";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import SettingsScreen from "app/features/settings";
import BalanceScreen from "app/features/balance/ui/BalanceTab/BalanceScreen";
import UpcomingPaymentsMonth from "app/features/upcomingPayments/ui/UpcomingPaymentsMonth";
import ManageUpcomingPaymentsButton from "app/features/upcomingPayments/ui/ManageUpcomingPaymentsButton";
import { useUpcomingAlertSummary } from "app/features/upcomingPayments/modules/useUpcomingAlertSummary";
import { useColors } from "app/theme/useThemedStyles";

const Tab = createBottomTabNavigator<HomeStackParamList>();

const HomeNavigator = () => {
  const { header, primary } = useColors();
  const { missed } = useUpcomingAlertSummary();

  return (
    <Tab.Navigator
      initialRouteName='Balance'
      screenOptions={{
        tabBarActiveTintColor: primary,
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
          tabBarIcon: ({ color, size }) => <Ionicons name='wallet' size={size} color={color} />,
          headerShown: false,
        }}
      />
      <Tab.Screen
        name='Upcoming'
        component={UpcomingPaymentsMonth}
        options={{
          title: "Upcoming payments",
          tabBarLabel: "Upcoming",
          tabBarIcon: ({ color, size }) => <Ionicons name='calendar' size={size} color={color} />,
          // Dot only; the banner already shows the count
          ...getTabBarDotBadge(missed > 0),
          headerRight: () => <ManageUpcomingPaymentsButton />,
        }}
      />
      <Tab.Screen
        name='Settings'
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name='settings' size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

export default HomeNavigator;
