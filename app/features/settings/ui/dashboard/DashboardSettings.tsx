import { StyleSheet, View } from "react-native";
import React, { FC } from "react";
import { DashboardOptions } from "app/context/DashboardOptions/dashboardSettingStorage";
import Label from "components/Label";
import AppSwitch from "components/AppSwitch";
import { useDashboardOptions } from "app/context/DashboardOptions/DashboardOptionsContext";
import ShadowBoxView from "components/ShadowBoxView";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { settingsStrings } from "constants/strings";

const dashboardItems: {
  title: string;
  description: string;
  key: keyof DashboardOptions;
}[] = [
  {
    title: settingsStrings.dashboardItems.showTotalBalance.title,
    description: settingsStrings.dashboardItems.showTotalBalance.description,
    key: "showTotalBalance",
  },
  {
    title: settingsStrings.dashboardItems.showMonthlySummary.title,
    description: settingsStrings.dashboardItems.showMonthlySummary.description,
    key: "showMonthlySummary",
  },
  {
    title: settingsStrings.dashboardItems.showBalanceTrend.title,
    description: settingsStrings.dashboardItems.showBalanceTrend.description,
    key: "showBalanceTrend",
  },
  {
    title: settingsStrings.dashboardItems.showUpcomingPayments.title,
    description: settingsStrings.dashboardItems.showUpcomingPayments.description,
    key: "showUpcomingPayments",
  },
  {
    title: settingsStrings.dashboardItems.showRecentTransactions.title,
    description: settingsStrings.dashboardItems.showRecentTransactions.description,
    key: "showRecentTransactions",
  },
];

const DashboardSettings: FC = () => {
  const { options, updateOption } = useDashboardOptions();
  const styles = useThemedStyles(themedStyles);
  const handleToggle = (key: keyof DashboardOptions, isSelected: boolean) => {
    updateOption({ [key]: isSelected });
  };
  return (
    <View style={styles.container}>
      {dashboardItems.map((item) => (
        <ShadowBoxView key={item.key} style={styles.itemContainer}>
          <View style={styles.textContainer}>
            <Label style={styles.text}>{item.title}</Label>
            <Label style={styles.description}>{item.description}</Label>
          </View>
          <AppSwitch
            value={options[item.key]}
            onValueChange={(isSelected) => handleToggle(item.key, isSelected)}
          />
        </ShadowBoxView>
      ))}
    </View>
  );
};

export default DashboardSettings;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { padding: 16 },
    itemContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8,
      paddingHorizontal: 16,
    },
    textContainer: {
      flex: 1,
      paddingVertical: 8,
    },
    text: {
      fontSize: 16,
      marginBottom: 4,
      fontWeight: "500",
    },
    description: {
      color: theme.colors.muted,
    },
  });
