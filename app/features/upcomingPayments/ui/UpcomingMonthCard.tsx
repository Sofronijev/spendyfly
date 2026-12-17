import React from "react";
import { StyleSheet } from "react-native";
import Label from "components/Label";
import ShadowBoxView from "components/ShadowBoxView";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { upcomingPaymentStrings } from "constants/strings";
import UpcomingPaymentRow from "./UpcomingPaymentRow";
import UpcomingSummary from "./UpcomingSummary";
import { groupInstancesByPayment } from "../modules/groupInstancesByPayment";

type Props = {
  title: string;
  month: "this" | "next";
  instances: UpcomingMonthRow[];
};

const UpcomingMonthCard: React.FC<Props> = ({ title, month, instances }) => {
  const styles = useThemedStyles(themedStyles);
  const rows = groupInstancesByPayment(instances);

  return (
    <ShadowBoxView style={styles.container}>
      <Label style={styles.title}>{title}</Label>
      {rows.length === 0 ? (
        <Label style={styles.emptyText}>{upcomingPaymentStrings.allCaughtUp}</Label>
      ) : (
        <>
          <UpcomingSummary rows={instances} size={month === "this" ? "large" : "small"} />
          {rows.map((row) => (
            <UpcomingPaymentRow key={row.id} row={row} month={month} />
          ))}
        </>
      )}
    </ShadowBoxView>
  );
};

export default UpcomingMonthCard;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      borderRadius: 10,
      padding: 10,
      gap: 4,
    },
    title: {
      fontSize: 12,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 0.6,
      color: theme.colors.muted,
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.muted,
      paddingVertical: 8,
    },
  });
