import { StyleSheet, View } from "react-native";
import React from "react";
import Label from "components/Label";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useTranslation } from "react-i18next";
import { countSummary, formatForecast } from "../modules/upcomingSummary";

type Props = {
  rows: UpcomingMonthRow[];
  size: "large" | "small";
};

const UpcomingSummary: React.FC<Props> = ({ rows, size }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { missed, due, needsReview } = countSummary(rows);
  const counts = [
    missed > 0 && {
      text: t("upcomingPayment.missedCount", { count: missed }),
      style: styles.missed,
    },
    needsReview > 0 && {
      text: t("upcomingPayment.needsReviewCount", { count: needsReview }),
      style: styles.missed,
    },
    due > 0 && { text: t("upcomingPayment.dueCount", { count: due }), style: styles.due },
  ].filter((part) => part !== false);
  const forecast = formatForecast(rows, { delimiter, decimal });

  return (
    <View style={styles.container}>
      {forecast ? (
        <Label style={size === "large" ? styles.forecastLarge : styles.forecastSmall}>
          {forecast.text}
          {forecast.isEstimated ? (
            <Label style={styles.estimateNote}>{t("upcomingPayment.estimatedSuffix")}</Label>
          ) : null}
        </Label>
      ) : null}
      <View style={styles.counts}>
        {counts.map((part, index) => (
          <Label key={part.text} style={part.style}>
            {part.text}
            {index < counts.length - 1 && <Label style={styles.dot}> ·</Label>}
          </Label>
        ))}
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
    estimateNote: {
      fontSize: 12,
      fontWeight: "normal",
      color: theme.colors.grey,
    },
    counts: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      columnGap: 4,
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
