import { Pressable, StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import CategoryIcon from "components/CategoryIcon";
import ButtonText from "components/ButtonText";
import StatusBadge from "components/StatusBadge";
import colors from "constants/colors";
import { pressableOpacityStyle } from "modules/pressable";
import { dueDateShortLabel } from "modules/timeAndDate";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import { useAppNavigation } from "navigation/routes";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { isInstanceMissed } from "../modules/upcomingPaymentStatus";
import { formatExpectedAmount } from "../modules/formatPaymentAmount";
import { GroupedInstance } from "../modules/groupInstancesByPayment";
import { useTranslation } from "react-i18next";
import { useSkipInstanceSheet } from "./useSkipInstanceSheet";

type Props = {
  row: GroupedInstance<UpcomingMonthRow>;
  month: "this" | "next";
};

const UpcomingPaymentRow: React.FC<Props> = ({ row, month }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const navigation = useAppNavigation();
  const { openSkipSheet } = useSkipInstanceSheet(row.upcomingPaymentId);

  const {
    id,
    upcomingPaymentId,
    name,
    dueDate,
    expectedAmount,
    estimatedAmount,
    iconFamily,
    iconName,
    iconColor,
    staleSince,
    instanceCount,
  } = row;
  const amountLabel = formatExpectedAmount(expectedAmount, estimatedAmount, { delimiter, decimal });
  const isStale = staleSince != null;
  const isMissed = !isStale && isInstanceMissed(row);
  const moreCount = instanceCount - 1;
  const moreLabel =
    month === "this"
      ? t("upcomingPayment.moreThisMonth", { count: moreCount })
      : t("upcomingPayment.moreNextMonth", { count: moreCount });

  const openDetail = () => {
    navigation.navigate("UpcomingPaymentDetails", { id: upcomingPaymentId });
  };

  const openPaySheet = () => {
    navigation.navigate("Transaction", { upcomingPaymentInstanceId: id });
  };

  return (
    <Pressable style={pressableOpacityStyle(styles.container)} onPress={openDetail}>
      <View style={styles.icon}>
        <CategoryIcon color={iconColor} iconFamily={iconFamily} name={iconName} />
      </View>
      <View style={styles.descriptionContainer}>
        <View style={styles.nameRow}>
          <Label numberOfLines={1} style={styles.name}>
            {name}
          </Label>
          {moreCount > 0 && (
            <Label style={styles.morePill} accessibilityLabel={moreLabel}>
              {t("upcomingPayment.morePill", { count: moreCount })}
            </Label>
          )}
        </View>
        <View style={styles.metaRow}>
          <Label style={styles.dueDate} numberOfLines={1}>
            {t("upcomingPayment.due", { date: dueDateShortLabel(dueDate) })}
          </Label>
          {isStale && <StatusBadge label={t("upcomingPayment.needsReview")} tone='danger' />}
          {isMissed && <StatusBadge label={t("upcomingPayment.missed")} tone='danger' />}
        </View>
      </View>
      <View style={styles.rightColumn}>
        <Label style={[styles.amount, amountLabel.isEstimate && styles.amountVariable]}>
          {amountLabel.text}
        </Label>
        <View style={styles.actions}>
          <ButtonText
            title={t("upcomingPayment.pay")}
            onPress={openPaySheet}
            buttonStyle={styles.actionText}
          />
          <ButtonText
            title={t("upcomingPayment.skip")}
            type='muted'
            onPress={() => openSkipSheet(id)}
            buttonStyle={styles.actionText}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default UpcomingPaymentRow;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
    },
    icon: {
      paddingHorizontal: 10,
    },
    descriptionContainer: {
      flex: 1,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    name: {
      fontSize: 15,
      fontWeight: "bold",
      flexShrink: 1,
    },
    morePill: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.white,
      backgroundColor: theme.colors.primary,
      borderRadius: 9,
      minWidth: 18,
      paddingHorizontal: 6,
      paddingVertical: 1,
      overflow: "hidden",
      textAlign: "center",
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 2,
      flexWrap: "wrap",
      gap: 8,
    },
    dueDate: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    rightColumn: {
      alignItems: "flex-end",
      paddingHorizontal: 10,
      maxWidth: "45%",
    },
    amount: {
      fontSize: 16,
      fontWeight: "bold",
    },
    amountVariable: {
      color: theme.colors.grey,
    },
    actions: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-end",
      columnGap: 16,
      rowGap: 4,
      marginTop: 4,
    },
    actionText: {
      fontSize: 13,
      fontWeight: "600",
    },
  });
