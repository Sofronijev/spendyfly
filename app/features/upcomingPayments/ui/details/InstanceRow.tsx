import React from "react";
import { StyleSheet, View } from "react-native";
import Label from "components/Label";
import ButtonText from "components/ButtonText";
import StatusBadge from "components/StatusBadge";
import { calendarDateFormat, getFormattedDate } from "modules/timeAndDate";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingPaymentInstanceRow } from "app/queries/upcomingPayments";
import { formatPaymentAmount, getInstanceAmount } from "../../modules/formatPaymentAmount";
import { useTranslation } from "react-i18next";
import { t } from "app/i18n";
import { useLeftHandedMode } from "app/context/LeftHandedMode/LeftHandedModeContext";

type Props = {
  row: UpcomingPaymentInstanceRow;
  isMissed: boolean;
  estimatedAmount: number | null;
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
  paid: { label: t("upcomingPayment.paid"), tone: "success" },
  paidOther: { label: t("upcomingPayment.paidElsewhere"), tone: "success" },
  missed: { label: t("upcomingPayment.missed"), tone: "danger" },
  canceled: { label: t("upcomingPayment.skipped"), tone: "muted" },
  pending: null,
};

const InstanceRow: React.FC<Props> = ({
  row,
  isMissed,
  estimatedAmount,
  paymentCurrency,
  decimal,
  delimiter,
  onPay,
  onSkip,
  onRestore,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themeStyles);
  const { isLeftHanded } = useLeftHandedMode();
  const meta = isMissed ? statusMeta.missed : statusMeta[row.status];
  const { amount, isEstimate } = getInstanceAmount(row, estimatedAmount);
  const actionRowStyle = [styles.actionRow, isLeftHanded && styles.actionRowLeft];
  const canRestore = row.status === "canceled" || row.status === "paidOther";
  // When paid, show the wallet's currency (the actual money that moved).
  // When unpaid, fall back to the payment's own currency (the expected amount).
  const currency =
    row.transactionAmount != null
      ? row.paidCurrencySymbol || row.paidCurrencyCode || paymentCurrency
      : paymentCurrency;

  const amountText = formatPaymentAmount(amount, { delimiter, decimal, currency });

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Label style={styles.date}>{getFormattedDate(row.dueDate, calendarDateFormat)}</Label>
          {meta ? <StatusBadge label={meta.label} tone={meta.tone} /> : null}
        </View>
        {amount != null ? (
          <Label style={[styles.amount, isEstimate && styles.amountEstimate]}>
            {isEstimate ? `~${amountText}` : amountText}
          </Label>
        ) : null}
      </View>
      {row.status === "pending" && (
        <View style={actionRowStyle}>
          <ButtonText
            title={t("upcomingPayment.pay")}
            onPress={() => onPay(row.id)}
            buttonStyle={styles.actionText}
          />
          <ButtonText
            title={t("upcomingPayment.skip")}
            type='muted'
            onPress={() => onSkip(row.id)}
            buttonStyle={styles.actionText}
          />
        </View>
      )}
      {canRestore && (
        <View style={actionRowStyle}>
          <ButtonText
            title={t("upcomingPayment.restore")}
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
    actionRowLeft: {
      justifyContent: "flex-start",
    },
    actionText: {
      fontSize: 13,
      fontWeight: "600",
    },
    left: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      columnGap: 10,
      rowGap: 4,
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
    amountEstimate: {
      color: theme.colors.grey,
    },
  });
