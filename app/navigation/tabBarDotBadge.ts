import { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";
import colors from "constants/colors";

export const getTabBarDotBadge = (
  visible: boolean,
): Pick<BottomTabNavigationOptions, "tabBarBadge" | "tabBarBadgeStyle"> => ({
  tabBarBadge: visible ? "" : undefined,
  tabBarBadgeStyle: {
    minWidth: 10,
    height: 10,
    borderRadius: 5,
    paddingHorizontal: 0,
    top: 0,
    end: 0,
    backgroundColor: colors.redDark,
  },
});
