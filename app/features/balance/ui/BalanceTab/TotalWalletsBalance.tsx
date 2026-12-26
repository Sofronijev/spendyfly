import { StyleSheet, View, ScrollView } from "react-native";
import React, { FC, useEffect } from "react";
import ShadowBoxView from "components/ShadowBoxView";
import { useGetWalletsWithBalance } from "app/queries/wallets";
import { Wallet } from "db";
import Label from "components/Label";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { formatDecimalDigits, roundDecimals } from "modules/numbers";
import { useGetNumberSeparatorQuery, useGetShowTotalAmount } from "app/queries/user";
import TotalAmountToggle from "./TotalAmountToggle";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";

const ANIMATION_CONFIG = {
  duration: 500,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

export const formatAllWalletTotals = (wallets: Wallet[]) => {
  const grouped = new Map<
    string,
    {
      amount: number;
      currencyCode: string;
      currencySymbol: string;
    }
  >();

  wallets.forEach((wallet) => {
    const key = wallet.currencyCode || "NO_CURRENCY"; // za opciju ako nije izabrana valuta

    const prev = grouped.get(key);

    if (prev) {
      prev.amount += wallet.currentBalance;
    } else {
      grouped.set(key, {
        amount: wallet.currentBalance,
        currencyCode: wallet.currencyCode ?? "",
        currencySymbol: wallet.currencySymbol ?? "",
      });
    }
  });

  return Array.from(grouped.values());
};

const TotalWalletsBalance: FC = () => {
  const { data, isLoading } = useGetWalletsWithBalance();
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { showTotalAmount } = useGetShowTotalAmount();
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const walletsTotal = formatAllWalletTotals(data);

  const visibility = useSharedValue(showTotalAmount ? 1 : 0);
  const amountsHeight = useSharedValue(0);

  useEffect(() => {
    visibility.set(withTiming(showTotalAmount ? 1 : 0, ANIMATION_CONFIG));
  }, [showTotalAmount, visibility]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: visibility.get() }));
  // Animate to the measured height so the collapse moves for the whole duration.
  const collapseStyle = useAnimatedStyle(() => ({
    height: visibility.get() * amountsHeight.get(),
    opacity: visibility.get(),
  }));

  const isSingleCurrency = walletsTotal.length === 1;
  const walletCountLabel = t("balance.walletCount", { count: data.length });

  const renderAmount = (amount: number, currencyCode: string, currencySymbol: string) => {
    const currency = currencySymbol || currencyCode;
    return (
      <View
        key={currencyCode || "NO_CURRENCY"}
        style={[styles.amountRow, !isSingleCurrency && styles.currencyChip]}
      >
        <Label
          style={[styles.amount, roundDecimals(amount) < 0 && styles.negative]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {formatDecimalDigits(amount, delimiter, decimal)}
        </Label>
        {!!currency && <Label style={styles.currency}>{currency}</Label>}
      </View>
    );
  };

  const amounts = walletsTotal.map(({ amount, currencyCode, currencySymbol }) =>
    renderAmount(amount, currencyCode, currencySymbol),
  );

  return (
    <ShadowBoxView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Label style={[styles.title, !showTotalAmount && styles.mutedTitle]}>
            {t("balance.total")}
          </Label>
          {!!data.length && <Label style={styles.subtitle}>{walletCountLabel}</Label>}
        </View>
        {isSingleCurrency && (
          <Animated.View
            style={[styles.singleAmount, fadeStyle]}
            pointerEvents={showTotalAmount ? "auto" : "none"}
          >
            {amounts}
          </Animated.View>
        )}
        <TotalAmountToggle size={20} />
      </View>

      {!walletsTotal.length && !isLoading && (
        <Label style={styles.emptyText}>{t("balance.noWallets")}</Label>
      )}

      {walletsTotal.length > 1 && (
        <Animated.View
          style={[styles.amountsCollapse, collapseStyle]}
          pointerEvents={showTotalAmount ? "auto" : "none"}
        >
          {/* Absolute, so the parent's animated height can't shrink what is measured */}
          <View
            style={styles.amountsMeasure}
            onLayout={(e) => {
              amountsHeight.set(e.nativeEvent.layout.height);
            }}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.amountsList}
            >
              {amounts}
            </ScrollView>
          </View>
        </Animated.View>
      )}
    </ShadowBoxView>
  );
};

export default TotalWalletsBalance;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      marginHorizontal: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 16,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
    },
    title: {
      fontSize: 15,
      fontWeight: "700",
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.muted,
      marginTop: 6,
    },
    singleAmount: {
      flex: 1,
      alignItems: "flex-end",
    },
    mutedTitle: {
      color: theme.colors.muted,
    },
    // Scroll edge to edge so a cut-off chip hints there is more to swipe.
    amountsCollapse: {
      marginHorizontal: -16,
      overflow: "hidden",
    },
    amountsMeasure: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
    },
    amountsList: {
      gap: 8,
      paddingHorizontal: 16,
      paddingTop: 10,
    },
    currencyChip: {
      backgroundColor: theme.colors.cardInner,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    amountRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
      flexShrink: 1,
    },
    amount: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text,
      letterSpacing: -0.3,
      flexShrink: 1,
    },
    negative: {
      color: theme.colors.redDark,
    },
    currency: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.colors.muted,
    },
  });
