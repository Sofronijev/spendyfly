import React from "react";
import { StyleSheet, View } from "react-native";
import Label from "components/Label";
import ButtonText from "components/ButtonText";
import StatusBadge from "components/StatusBadge";
import { calendarDateFormat, getFormattedDate } from "modules/timeAndDate";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingPaymentInstanceRow } from "app/queries/upcomingPayments";
import { formatPaymentAmount } from "../../modules/formatPaymentAmount";
import { upcomingPaymentStrings } from "constants/strings";

type Props = {
  row: UpcomingPaymentInstanceRow;
  isMissed: boolean;
  paymentCurrency: string;
  decimal: string;
  delimiter: string;
  onPay: (instanceId: number) => void;
  onSkip: (instanceId: number) => void;
  onRestore: (instanceId: number) => void;
};

// Not yet due instances get no badge
const statusMeta: Record<
  UpcomingPaymentInstanceRow["status"] | "missed",
  { label: string; tone: "success" | "danger" | "muted" } | null
> = {
  paid: { label: "Paid", tone: "success" },
  paidOther: { label: upcomingPaymentStrings.paidElsewhere, tone: "success" },
  missed: { label: "Missed", tone: "danger" },
  canceled: { label: "Canceled", tone: "muted" },
  pending: null,
};

const InstanceRow: React.FC<Props> = ({
  row,
  isMissed,
  paymentCurrency,
  decimal,
  delimiter,
  onPay,
  onSkip,
  onRestore,
}) => {
  const styles = useThemedStyles(themeStyles);
  const meta = isMissed ? statusMeta.missed : statusMeta[row.status];
  const paidAmount =
    row.transactionAmount != null ? Math.abs(row.transactionAmount) : row.expectedAmount ?? null;
  const canRestore = row.status === "canceled" || row.status === "paidOther";
  // When paid, show the wallet's currency (the actual money that moved).
  // When unpaid, fall back to the payment's own currency (the expected amount).
  const currency =
    row.transactionAmount != null
      ? row.paidCurrencySymbol || row.paidCurrencyCode || paymentCurrency
      : paymentCurrency;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Label style={styles.date}>{getFormattedDate(row.dueDate, calendarDateFormat)}</Label>
          {meta ? <StatusBadge label={meta.label} tone={meta.tone} /> : null}
        </View>
        <Label style={styles.amount}>
          {formatPaymentAmount(paidAmount, { delimiter, decimal, currency })}
        </Label>
      </View>
      {row.status === "pending" && (
        <View style={styles.actionRow}>
          <ButtonText
            title='Pay'
            onPress={() => onPay(row.id)}
            buttonStyle={styles.actionText}
          />
          <ButtonText
            title={upcomingPaymentStrings.skip}
            type='muted'
            onPress={() => onSkip(row.id)}
            buttonStyle={styles.actionText}
          />
        </View>
      )}
      {canRestore && (
        <View style={styles.actionRow}>
          <ButtonText
            title='Restore'
            onPress={() => onRestore(row.id)}
            buttonStyle={styles.actionText}
          />
        </View>
      )}
    </View>
  );
};

export default InstanceRow;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      gap: 8,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    actionRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 20,
    },
    actionText: {
      fontSize: 13,
      fontWeight: "600",
    },
    left: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flex: 1,
    },
    date: {
      fontSize: 14,
      fontWeight: "500",
    },
    amount: {
      fontSize: 14,
      fontWeight: "600",
    },
  });
