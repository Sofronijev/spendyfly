import { StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { upcomingPaymentStrings } from "constants/strings";
import { countMissedAndDue, formatForecast } from "../modules/upcomingSummary";

type Props = {
  rows: UpcomingMonthRow[];
  size: "large" | "small";
};

const UpcomingSummary: React.FC<Props> = ({ rows, size }) => {
  const styles = useThemedStyles(themedStyles);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { missed, due } = countMissedAndDue(rows);
  const forecast = formatForecast(rows, { delimiter, decimal });

  return (
    <View style={styles.container}>
      {forecast ? (
        <Label style={size === "large" ? styles.forecastLarge : styles.forecastSmall}>
          {forecast}
        </Label>
      ) : null}
      <View style={styles.counts}>
        {missed > 0 && (
          <Label style={styles.missed}>{upcomingPaymentStrings.missedCount(missed)}</Label>
        )}
        {missed > 0 && due > 0 && <Label style={styles.dot}>·</Label>}
        {due > 0 && <Label style={styles.due}>{upcomingPaymentStrings.dueCount(due)}</Label>}
      </View>
    </View>
  );
};

export default UpcomingSummary;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingBottom: 4,
      gap: 2,
    },
    forecastLarge: {
      fontSize: 20,
      fontWeight: "bold",
    },
    forecastSmall: {
      fontSize: 16,
      fontWeight: "bold",
    },
    counts: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    missed: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.redDark,
    },
    due: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.muted,
    },
    dot: {
      fontSize: 14,
      color: theme.colors.muted,
    },
  });
