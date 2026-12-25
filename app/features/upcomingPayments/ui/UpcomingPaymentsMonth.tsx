import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import NullScreen from "components/NullScreen";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useAppNavigation } from "navigation/routes";
import {
  useGetLaterInstances,
  useGetNextMonthInstances,
  useGetThisMonthInstances,
} from "app/queries/upcomingPayments";
import { upcomingPaymentStrings } from "constants/strings";
import { useFloatingTabBarSpace } from "app/navigation/useFloatingTabBarSpace";
import UpcomingMonthCard from "./UpcomingMonthCard";
import UpcomingLaterCard from "./UpcomingLaterCard";

const UpcomingPaymentsMonth: React.FC = () => {
  const styles = useThemedStyles(themedStyles);
  const navigation = useAppNavigation();
  const bottomPadding = useFloatingTabBarSpace();
  const { data: rows, isLoading } = useGetThisMonthInstances();
  const { data: nextRows, isLoading: isNextLoading } = useGetNextMonthInstances();
  const { data: laterRows, isLoading: isLaterLoading } = useGetLaterInstances();

  if (isLoading || isNextLoading || isLaterLoading) return <View style={styles.container} />;

  if (rows.length === 0 && nextRows.length === 0 && laterRows.length === 0) {
    return (
      <View style={styles.container}>
        <NullScreen
          icon='calendar'
          title={upcomingPaymentStrings.emptyMonth.title}
          subtitle={upcomingPaymentStrings.emptyMonth.subtitle}
          buttonText={upcomingPaymentStrings.emptyMonth.button}
          onPress={() => navigation.navigate("UpcomingPayment")}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
    >
      <UpcomingMonthCard title={upcomingPaymentStrings.thisMonth} month='this' instances={rows} />
      {nextRows.length > 0 ? (
        <UpcomingMonthCard
          title={upcomingPaymentStrings.nextMonth}
          month='next'
          instances={nextRows}
        />
      ) : null}
      {laterRows.length > 0 ? <UpcomingLaterCard rows={laterRows} /> : null}
    </ScrollView>
  );
};

export default UpcomingPaymentsMonth;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: 16,
      gap: 16,
    },
  });
