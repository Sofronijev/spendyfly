import { StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import { UpcomingInstanceSectionRow } from "app/queries/upcomingPayments";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { upcomingPaymentStrings } from "constants/strings";
import { countMissedAndDue, formatForecast } from "../modules/upcomingSummary";

type Props = {
  rows: UpcomingInstanceSectionRow[];
};

const UpcomingSummary: React.FC<Props> = ({ rows }) => {
  const styles = useThemedStyles(themedStyles);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { missed, due } = countMissedAndDue(rows);
  const forecast = formatForecast(rows, { delimiter, decimal });

  return (
    <View style={styles.container}>
      <View style={styles.counts}>
        {missed > 0 && (
          <Label style={styles.missed}>{upcomingPaymentStrings.missedCount(missed)}</Label>
        )}
        {missed > 0 && due > 0 && <Label style={styles.dot}>·</Label>}
        {due > 0 && <Label style={styles.due}>{upcomingPaymentStrings.dueCount(due)}</Label>}
      </View>
      {forecast ? (
        <Label style={styles.forecast}>{upcomingPaymentStrings.expected(forecast)}</Label>
      ) : null}
    </View>
  );
};

export default UpcomingSummary;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 4,
      paddingBottom: 8,
      gap: 2,
    },
    counts: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    missed: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.redDark,
    },
    due: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.muted,
    },
    dot: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    forecast: {
      fontSize: 13,
      color: theme.colors.muted,
    },
  });
