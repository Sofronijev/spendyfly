import {
  Alert,
  ListRenderItem,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import React from "react";
import MaterialIcons from "@react-native-vector-icons/material-icons/static";
import Label from "components/Label";
import { formatDecimalDigits, roundDecimals } from "modules/numbers";
import Carousel from "components/Carousel";
import { useAppNavigation } from "navigation/routes";
import { Wallet } from "db";
import {
  useChangeCurrentBalanceMutation,
  useSetSelectedWalletMutation,
  useGetWalletsWithBalance,
} from "app/queries/wallets";
import { useGetNumberSeparatorQuery, useGetShowTotalAmount } from "app/queries/user";
import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { changeBalanceStrings, transferStrings } from "constants/strings";
import { useTranslation } from "react-i18next";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import TotalAmountToggle from "./TotalAmountToggle";
import { useDashboardOptions } from "app/context/DashboardOptions/DashboardOptionsContext";
import { addColorOpacity } from "modules/colorHelper";

const WALLET_SPACING = 8;
const HORIZONTAL_PADDING = 16;
const WALLET_HEIGHT = 170;

const walletKeyExtractor = (item: Wallet) => `${item.walletId}`;

type WalletListProps = { selectedWalletId?: number | null };

const findWalletIndex = (walletId: number, wallets: Wallet[]) => {
  const index = wallets.findIndex((wallet) => wallet.walletId === walletId);
  return index < 0 ? undefined : index;
};
const WalletList: React.FC<WalletListProps> = ({ selectedWalletId }) => {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const navigation = useAppNavigation();
  const { data: wallets } = useGetWalletsWithBalance();
  const { setSelectedWallet } = useSetSelectedWalletMutation();
  const { changeCurrentBalance } = useChangeCurrentBalanceMutation();
  const { showTotalAmount } = useGetShowTotalAmount();
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { openSheet } = useActionSheet();
  const tStyles = useThemedStyles(themedStyles);
  const { options } = useDashboardOptions();
  const colors = useColors();

  const canTransfer = wallets.length >= 2;

  const startingIndex =
    wallets.length && selectedWalletId ? findWalletIndex(selectedWalletId, wallets) : undefined;

  const onWalletChange = (item: Wallet) => {
    setSelectedWallet(item.walletId);
  };

  const onBalancePress = (walletId: number, balance: number) => {
    openSheet({
      type: SHEETS.NUMERIC_KEYBOARD,
      props: {
        onSetAmount: (newAmount: number) => {
          if (Number(newAmount).toFixed(2) === Number(balance).toFixed(2)) return;
          changeCurrentBalance({ id: walletId, currentAmount: balance, newAmount });
        },
        title: changeBalanceStrings.title,
        subtitle: changeBalanceStrings.subtitle,
        showOperators: true,
        initialValue: roundDecimals(balance),
      },
    });
  };

  const walletWidth = width - HORIZONTAL_PADDING * 2;

  const onTransfer = (walletId: number) => () => {
    if (canTransfer) {
      navigation.navigate("TransferForm", { walletId });
    } else {
      Alert.alert(
        transferStrings.notPossibleTitle,
        transferStrings.notPossibleMessage,
      );
    }
  };

  const renderWallet: ListRenderItem<Wallet> = ({ item }) => {
    return (
      <View style={[tStyles.walletContainer, { borderColor: item.color }]}>
        <View>
          <View style={styles.row}>
            <Label style={styles.walletName}>{item.walletName}</Label>
            {!options.showTotalBalance && <TotalAmountToggle />}
          </View>
          <Label style={styles.balanceLabel}>{t("balance.currentBalance")}</Label>
          <View style={styles.balanceRow}>
            <Label
              style={[
                styles.walletValue,
                showTotalAmount && roundDecimals(item.currentBalance) < 0 && tStyles.negative,
              ]}
            >
              {showTotalAmount
                ? `${formatDecimalDigits(item.currentBalance, delimiter, decimal)}`
                : "*******"}
            </Label>
            {showTotalAmount && (
              <Label style={[styles.walletValue, tStyles.currencySymbol]}>{`${
                item.currencySymbol || item.currencyCode
              }`}</Label>
            )}
          </View>
        </View>
        <View style={styles.row}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onTransfer(item.walletId)}
            style={tStyles.buttonContainer}
          >
            <MaterialIcons name='swap-horiz' size={18} color={colors.primary} />
            <Label style={tStyles.button}>{t("balance.transfer")}</Label>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            style={tStyles.buttonContainer}
            onPress={() => onBalancePress(item.walletId, item.currentBalance)}
          >
            <MaterialIcons name='tune' size={18} color={colors.primary} />
            <Label style={tStyles.button}>{t("balance.adjust")}</Label>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (!wallets.length) return null;

  return (
    <>
      <Carousel
        // Key is used to reset carousel when wallets change (mostly when wallet is deleted so there is no empty space)
        key={`${wallets.length}-wallets`}
        data={wallets}
        renderItem={renderWallet}
        keyExtractor={walletKeyExtractor}
        itemWidth={walletWidth}
        itemSpacing={WALLET_SPACING}
        style={styles.walletCarousel}
        onSnapToItem={onWalletChange}
        initialIndex={startingIndex}
      />
      {/* <AppActivityIndicator isLoading={true} /> */}
    </>
  );
};

export default WalletList;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    walletContainer: {
      padding: 16,
      borderRadius: 20,
      backgroundColor: theme.colors.card,
      height: WALLET_HEIGHT,
      borderLeftWidth: 5,
      borderRightWidth: 5,
      justifyContent: "space-between",
    },
    buttonContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      borderWidth: 1,
      paddingVertical: 2,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderColor: addColorOpacity(theme.colors.primary, 0.5),
      alignContent: "center",
      justifyContent: "center",
    },
    currencySymbol: {
      color: theme.colors.placeholder,
    },
    negative: {
      color: theme.colors.redDark,
    },
    button: {
      paddingVertical: 3,
      paddingHorizontal: 0,
      color: theme.colors.primary,
    },
  });

const styles = StyleSheet.create({
  walletCarousel: {
    paddingHorizontal: HORIZONTAL_PADDING,
    height: WALLET_HEIGHT,
  },

  balanceLabel: {
    fontSize: 12,
    fontWeight: "500",
    opacity: 0.6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  walletValue: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  walletName: {
    fontSize: 18,
    fontWeight: "700",
    paddingLeft: 0,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
});
