import { Pressable, StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import CategoryIcon from "components/CategoryIcon";
import ShadowBoxView from "components/ShadowBoxView";
import { calendarDateFormat, getFormattedDate } from "modules/timeAndDate";
import { pressableOpacityStyle } from "modules/pressable";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { UpcomingPaymentRow } from "app/queries/upcomingPayments";
import StatusBadge from "components/StatusBadge";
import { computeTotalCount } from "../modules/computeTotalCount";
import { getRecurrenceLabel } from "../modules/recurrenceLabel";
import { upcomingPaymentStrings } from "constants/strings";

type Props = {
  row: UpcomingPaymentRow;
  onPress?: () => void;
};

const UpcomingPaymentCard: React.FC<Props> = ({ row, onPress }) => {
  const styles = useThemedStyles(themedStyles);
  const {
    name,
    iconFamily,
    iconName,
    iconColor,
    recurrence,
    customIntervalValue,
    customIntervalUnit,
    endDate,
    paidCount,
    missedCount,
    staleSince,
    completed,
    isActive,
  } = row;
  const totalCount = computeTotalCount(row);
  const summary = [
    getRecurrenceLabel(recurrence, customIntervalValue, customIntervalUnit),
    endDate ? upcomingPaymentStrings.until(getFormattedDate(endDate, calendarDateFormat)) : null,
    totalCount != null
      ? upcomingPaymentStrings.paidOfTotal(paidCount, totalCount)
      : upcomingPaymentStrings.paidCount(paidCount),
    missedCount > 0 ? upcomingPaymentStrings.missedCount(missedCount) : null,
  ].filter((part) => part != null);

  const content = (
    <>
      <CategoryIcon color={iconColor} iconFamily={iconFamily} name={iconName} />
      <View style={styles.text}>
        <View style={styles.header}>
          <Label numberOfLines={1} style={styles.name}>
            {name}
          </Label>
          {isActive && completed ? <StatusBadge label={upcomingPaymentStrings.completed} tone='muted' /> : null}
          {isActive && staleSince ? (
            <StatusBadge label={upcomingPaymentStrings.needsReview} tone='danger' />
          ) : null}
        </View>
        {/* Separate labels so a line breaks only between parts */}
        <View style={styles.summary}>
          {summary.map((part, index) => (
            <Label key={part} style={styles.meta}>
              {index < summary.length - 1 ? `${part} ·` : part}
            </Label>
          ))}
        </View>
      </View>
    </>
  );

  return (
    <ShadowBoxView>
      {onPress ? (
        <Pressable
          onPress={onPress}
          style={pressableOpacityStyle(styles.pressable)}
        >
          {content}
        </Pressable>
      ) : (
        <View style={styles.pressable}>{content}</View>
      )}
    </ShadowBoxView>
  );
};

export default UpcomingPaymentCard;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    pressable: {
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
      gap: 12,
    },
    text: {
      flex: 1,
      gap: 2,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    name: {
      fontSize: 16,
      fontWeight: "bold",
      flex: 1,
    },
    summary: {
      flexDirection: "row",
      flexWrap: "wrap",
      columnGap: 4,
    },
    meta: {
      fontSize: 13,
      color: theme.colors.muted,
    },
  });
