import React, { useState } from "react";
import { StyleSheet } from "react-native";
import Label from "components/Label";
import ShadowBoxView from "components/ShadowBoxView";
import ButtonText from "components/ButtonText";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { useTranslation } from "react-i18next";
import UpcomingPaymentRow from "./UpcomingPaymentRow";
import UpcomingSummary from "./UpcomingSummary";
import { groupInstancesByPayment } from "../modules/groupInstancesByPayment";

type Props = {
  title: string;
  month: "this" | "next";
  instances: UpcomingMonthRow[];
};

const UpcomingMonthCard: React.FC<Props> = ({ title, month, instances }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const rows = groupInstancesByPayment(instances);
  // Next month starts as its summary only, so this month stays the focus
  const [isExpanded, setIsExpanded] = useState(month === "this");

  return (
    <ShadowBoxView style={styles.container}>
      <Label style={styles.title}>{title}</Label>
      {rows.length === 0 ? (
        <Label style={styles.emptyText}>{t("upcomingPayment.allCaughtUp")}</Label>
      ) : (
        <>
          <UpcomingSummary rows={instances} size={month === "this" ? "large" : "small"} />
          {isExpanded &&
            rows.map((row) => <UpcomingPaymentRow key={row.id} row={row} month={month} />)}
          {month === "next" && (
            <ButtonText
              title={
                isExpanded ? t("upcomingPayment.hidePayments") : t("upcomingPayment.showPayments")
              }
              onPress={() => setIsExpanded((expanded) => !expanded)}
              style={styles.toggle}
              buttonStyle={styles.toggleText}
            />
          )}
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
    toggle: {
      alignSelf: "flex-start",
      paddingVertical: 4,
    },
    toggleText: {
      fontSize: 13,
      fontWeight: "600",
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.muted,
      paddingVertical: 8,
    },
  });
