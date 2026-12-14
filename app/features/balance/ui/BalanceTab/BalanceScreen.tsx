import { StyleSheet, View, type ScrollViewInstance } from "react-native";
import React, { useEffect, useRef } from "react";
import FloatingActionButton, { FAB_GAP, FAB_SIZE } from "components/FloatingActionButton";
import WalletList from "app/features/balance/ui/BalanceTab/WalletList";
import { ScrollView } from "react-native-gesture-handler";
import RecentTransactions from "app/features/balance/ui/BalanceTab/RecentTransactions";
import NullScreen from "components/NullScreen";
import MonthlyBalance from "./MonthlyBalance";
import { useSetStartingBalanceMutation, useGetSelectedWalletQuery } from "app/queries/wallets";
import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { startingBalanceStrings } from "constants/strings";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import TotalHistoryChart from "../HistoryChart/TotalHistoryChart";
import TotalWalletsBalance from "./TotalWalletsBalance";
import { useDashboardOptions } from "app/context/DashboardOptions/DashboardOptionsContext";
import { useIsFocused } from "@react-navigation/native";
import { DashboardOptions } from "app/context/DashboardOptions/dashboardSettingStorage";
import ButtonText from "components/ButtonText";
import { useAppNavigation } from "navigation/routes";
import ShadowBoxView from "components/ShadowBoxView";
import UpcomingPaymentsSection from "app/features/upcomingPayments/ui/UpcomingPaymentsSection";
import UpcomingPaymentsAlertBanner from "app/features/upcomingPayments/ui/UpcomingPaymentsAlertBanner";
import { useFloatingTabBarSpace } from "app/navigation/useFloatingTabBarSpace";

const BalanceScreen: React.FC = () => {
  const navigation = useAppNavigation();
  const { data: selectedWallet } = useGetSelectedWalletQuery();
  const { setStartingBalance } = useSetStartingBalanceMutation();
  const { openSheet } = useActionSheet();
  const tStyles = useThemedStyles(styles);
  const hasStartingBalance = !!selectedWallet?.startingBalance;
  const { options: dashboardOptions } = useDashboardOptions();
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const isFocused = useIsFocused();
  const prevOptionsRef = useRef<DashboardOptions | null>(null);
  const tabBarSpace = useFloatingTabBarSpace();
  const bottomPadding = tabBarSpace + FAB_SIZE + FAB_GAP;

  useEffect(() => {
    if (!isFocused) return;

    if (
      prevOptionsRef.current &&
      JSON.stringify(prevOptionsRef.current) !== JSON.stringify(dashboardOptions)
    ) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }

    prevOptionsRef.current = dashboardOptions;
  }, [dashboardOptions, isFocused]);

  const onChangeStartingBalance = () => {
    if (!selectedWallet) return;

    openSheet({
      type: SHEETS.NUMERIC_KEYBOARD,
      props: {
        onSetAmount: (amount: number) =>
          setStartingBalance({ id: selectedWallet.walletId, amount }),
        title: startingBalanceStrings.title,
        subtitle: startingBalanceStrings.subtitle,
      },
    });
  };

  return (
    <>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[tStyles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {dashboardOptions.showUpcomingPayments && (
          <View style={tStyles.itemContainer}>
            <UpcomingPaymentsAlertBanner />
          </View>
        )}
        {dashboardOptions.showTotalBalance && <TotalWalletsBalance />}
        <WalletList selectedWalletId={selectedWallet?.walletId} />
        {dashboardOptions.showMonthlySummary && (
          <View style={tStyles.itemContainer}>
            <MonthlyBalance />
          </View>
        )}
        {dashboardOptions.showBalanceTrend && (
          <View style={tStyles.itemContainer}>
            <TotalHistoryChart />
          </View>
        )}
        {dashboardOptions.showUpcomingPayments && (
          <View style={tStyles.itemContainer}>
            <UpcomingPaymentsSection />
          </View>
        )}
        {dashboardOptions.showRecentTransactions ? (
          <View style={tStyles.itemContainer}>
            <RecentTransactions
              isLoading={false}
              title='Recent transactions'
              nullScreen={
                <NullScreen
                  isLoading={false}
                  title='No transactions'
                  subtitle='Tap the plus sign (+) button to start tracking your expenses and incomes to gain better control of your finances.'
                  icon='wallet'
                  buttonText={hasStartingBalance ? undefined : "Add starting balance"}
                  onPress={onChangeStartingBalance}
                />
              }
            />
          </View>
        ) : (
          <ShadowBoxView style={tStyles.button}>
            <ButtonText
              title='View all transactions'
              onPress={() => {
                navigation.navigate("TransactionSearch");
              }}
            />
          </ShadowBoxView>
        )}
      </ScrollView>
      <FloatingActionButton
        bottomOffset={tabBarSpace}
        onPress={() => navigation.navigate("Transaction")}
      />
    </>
  );
};

export default BalanceScreen;

const styles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingTop: 64,
      backgroundColor: theme.colors.background,
      gap: 16,
    },
    itemContainer: {
      marginHorizontal: 16,
    },
    button: {
      padding: 16,
      marginHorizontal: 16,
    },
  });
