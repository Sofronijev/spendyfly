import React from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import NullScreen from "components/NullScreen";
import Label from "components/Label";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useAppNavigation } from "navigation/routes";
import {
  useGetNextUpcomingInstances,
  useGetUpcomingInstancesForSection,
} from "app/queries/upcomingPayments";
import UpcomingPaymentRow from "./UpcomingPaymentRow";
import UpcomingSummary from "./UpcomingSummary";
import { useFloatingTabBarSpace } from "app/navigation/useFloatingTabBarSpace";

const UpcomingPaymentsMonth: React.FC = () => {
  const styles = useThemedStyles(themedStyles);
  const navigation = useAppNavigation();
  const bottomPadding = useFloatingTabBarSpace();
  const contentStyle = [styles.content, { paddingBottom: bottomPadding }];
  const { data: rows, isLoading } = useGetUpcomingInstancesForSection();
  const { data: nextRows } = useGetNextUpcomingInstances(!isLoading && rows.length === 0);

  if (rows.length === 0 && nextRows.length === 0) {
    return (
      <View style={styles.container}>
        <NullScreen
          icon='calendar'
          title='No upcoming payments'
          subtitle='Add a recurring bill or subscription to keep track of it here.'
          buttonText='Add upcoming payment'
          onPress={() => navigation.navigate("UpcomingPayment")}
        />
      </View>
    );
  }

  if (rows.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.half}>
          <NullScreen
            icon='celebrate'
            title="You're all caught up!"
            subtitle='No upcoming payments for this month.'
          />
        </View>
        <ScrollView style={styles.half} contentContainerStyle={contentStyle}>
          <Label style={styles.sectionTitle}>Next up</Label>
          {nextRows.map((row) => (
            <UpcomingPaymentRow key={row.id} row={row} />
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={contentStyle}
      data={rows}
      keyExtractor={(row) => row.id.toString()}
      ListHeaderComponent={<UpcomingSummary rows={rows} />}
      renderItem={({ item }) => <UpcomingPaymentRow row={item} />}
    />
  );
};

export default UpcomingPaymentsMonth;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundPlain,
    },
    content: {
      padding: 16,
      gap: 8,
    },
    half: {
      flex: 1,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      color: theme.colors.muted,
      paddingHorizontal: 4,
    },
  });
