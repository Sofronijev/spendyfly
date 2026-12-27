import { FlatList, StyleSheet, View } from "react-native";
import React from "react";
import TransactionsRow from "components/TransactionRow";
import AppActivityIndicator from "components/AppActivityIndicator";
import NullScreen from "components/NullScreen";
import { TransactionListItem } from "db";
import { useGetTransactionsInfiniteQuery } from "app/queries/transactions";
import { useGetSelectedWalletQuery } from "app/queries/wallets";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useTransactionFilters } from "./context/TransactionFiltersContext";
import { useTranslation } from "react-i18next";
import { objectKeys } from "modules/utils";

const TransactionSearch = () => {
  const { t } = useTranslation();
  const { filters, filtersCounter } = useTransactionFilters();
  const { data: selectedWallet } = useGetSelectedWalletQuery();
  const {
    data: transactions,
    fetchNextPage,
    hasNextPage,
  } = useGetTransactionsInfiniteQuery({
    walletId: selectedWallet?.walletId,
    categoryIds: objectKeys(filters.categories).map(Number),
    typeIds: objectKeys(filters.types).flatMap((categoryId) =>
      objectKeys(filters.types[categoryId]).map(Number)
    ),
  });
  const styles = useThemedStyles(themeStyles);

  const searchMoreTransactions = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  if (!transactions.length && !!filtersCounter) {
    return (
      <View style={styles.container}>
        <NullScreen
          icon='search'
          isLoading={false}
          title={t("transaction.noTransactions.title")}
          subtitle={t("transaction.noTransactions.subtitle")}
        />
      </View>
    );
  }

  if (!transactions.length) {
    return (
      <View style={styles.container}>
        <NullScreen
          icon='wallet'
          isLoading={false}
          title={t("transaction.noTransactionSearch.title")}
          subtitle={t("transaction.noTransactionSearch.subtitle")}
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: TransactionListItem }) => (
    <TransactionsRow key={item.id} transaction={item} />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        style={styles.flatList}
        onEndReached={searchMoreTransactions}
        onEndReachedThreshold={0.2}
      />
      <AppActivityIndicator isLoading={false} />
    </View>
  );
};

export default TransactionSearch;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.backgroundPlain },
    flatList: {
      paddingHorizontal: 16,
    },
    text: {
      paddingHorizontal: 16,
      paddingVertical: 20,
    },
  });
