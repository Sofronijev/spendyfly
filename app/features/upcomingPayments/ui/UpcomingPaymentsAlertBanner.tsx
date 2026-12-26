import React from "react";
import { Pressable, StyleSheet } from "react-native";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons/static";
import Label from "components/Label";
import ShadowBoxView from "components/ShadowBoxView";
import { pressableOpacityStyle } from "modules/pressable";
import { useAppNavigation } from "navigation/routes";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import { useUpcomingAlertSummary } from "../modules/useUpcomingAlertSummary";
import { t } from "app/i18n";

const formatLine = (missed: number, dueToday: number, singleName: string | null): string => {
  if (missed > 0 && dueToday > 0) {
    return t("upcomingPayment.overdueAndDueToday", { missed, dueToday });
  }
  if (missed > 0) {
    return t("upcomingPayment.overdue", { count: missed });
  }
  if (dueToday === 1) {
    return singleName
      ? t("upcomingPayment.namedDueToday", { name: singleName })
      : t("upcomingPayment.oneDueToday");
  }
  return t("upcomingPayment.dueToday", { count: dueToday });
};

const UpcomingPaymentsAlertBanner: React.FC = () => {
  const styles = useThemedStyles(themedStyles);
  const { redDark, muted } = useColors();
  const navigation = useAppNavigation();
  const summary = useUpcomingAlertSummary();

  if (summary.missed === 0 && summary.dueToday === 0) return null;

  const onPress = () => {
    navigation.navigate("Home", { screen: "Upcoming" });
  };

  return (
    <Pressable onPress={onPress} style={pressableOpacityStyle()}>
      <ShadowBoxView style={styles.container}>
        <MaterialCommunityIcons
          name={summary.missed > 0 ? "alert-circle" : "calendar-clock"}
          size={22}
          color={redDark}
        />
        <Label style={styles.text} numberOfLines={2}>
          {formatLine(summary.missed, summary.dueToday, summary.singleName)}
        </Label>
        <MaterialCommunityIcons name='chevron-right' size={22} color={muted} />
      </ShadowBoxView>
    </Pressable>
  );
};

export default UpcomingPaymentsAlertBanner;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 12,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.redDark,
    },
    text: {
      flex: 1,
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text,
    },
  });
