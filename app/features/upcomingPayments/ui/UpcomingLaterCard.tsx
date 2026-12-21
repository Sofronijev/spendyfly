import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Label from "components/Label";
import CategoryIcon from "components/CategoryIcon";
import ShadowBoxView from "components/ShadowBoxView";
import StatusBadge from "components/StatusBadge";
import { pressableOpacityStyle } from "modules/pressable";
import { calendarDateFormat, getFormattedDate } from "modules/timeAndDate";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import { UpcomingLaterRow } from "app/queries/upcomingPayments";
import { useAppNavigation } from "navigation/routes";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { upcomingPaymentStrings } from "constants/strings";
import { formatExpectedAmount } from "../modules/formatPaymentAmount";

type Props = {
  rows: UpcomingLaterRow[];
};

const UpcomingLaterCard: React.FC<Props> = ({ rows }) => {
  const styles = useThemedStyles(themedStyles);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const navigation = useAppNavigation();

  return (
    <ShadowBoxView style={styles.container}>
      <Label style={styles.title}>{upcomingPaymentStrings.later}</Label>
      {rows.map((row) => {
        const amountLabel = formatExpectedAmount(row.expectedAmount, row.estimatedAmount, {
          delimiter,
          decimal,
        });
        return (
          <Pressable
            key={row.id}
            style={pressableOpacityStyle(styles.row)}
            onPress={() =>
              navigation.navigate("UpcomingPaymentDetails", { id: row.upcomingPaymentId })
            }
          >
            <View style={styles.icon}>
              <CategoryIcon color={row.iconColor} iconFamily={row.iconFamily} name={row.iconName} />
            </View>
            <View style={styles.text}>
              <Label numberOfLines={1} style={styles.name}>
                {row.name}
              </Label>
              <View style={styles.metaRow}>
                <Label style={styles.dueDate}>
                  {getFormattedDate(row.dueDate, calendarDateFormat)}
                </Label>
                {row.staleSince != null && (
                  <StatusBadge label={upcomingPaymentStrings.needsReview} tone='danger' />
                )}
              </View>
            </View>
            <Label style={[styles.amount, amountLabel.isEstimate && styles.amountVariable]}>
              {amountLabel.text}
            </Label>
          </Pressable>
        );
      })}
    </ShadowBoxView>
  );
};

export default UpcomingLaterCard;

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
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
    },
    icon: {
      paddingHorizontal: 10,
    },
    text: {
      flex: 1,
    },
    name: {
      fontSize: 15,
      fontWeight: "bold",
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
    amount: {
      fontSize: 15,
      fontWeight: "bold",
      paddingHorizontal: 10,
    },
    amountVariable: {
      color: theme.colors.muted,
      fontStyle: "italic",
    },
  });
