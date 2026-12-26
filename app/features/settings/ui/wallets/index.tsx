import { FlatList, StyleSheet, View } from "react-native";
import React from "react";
import AppActivityIndicator from "components/AppActivityIndicator";
import WalletSettingsItem from "./WalletSettingsItem";
import { useCreateWalletMutation, useGetWalletsWithBalance } from "app/queries/wallets";
import AlertPrompt from "components/AlertPrompt";
import { useTranslation } from "react-i18next";
import FloatingActionButton from "components/FloatingActionButton";
import { useFloatingButtonSpace } from "components/FloatingActionButton/useFloatingButtonSpace";

const WalletSettings: React.FC = () => {
  const { t } = useTranslation();
  const { data: wallets, isLoading: isWalletsLoading } = useGetWalletsWithBalance();
  const { createWallet, isLoading: isCreatingLoading } = useCreateWalletMutation();
  const { contentPaddingBottom } = useFloatingButtonSpace();
  const canDeleteWallet = wallets.length > 1;

  const onAddNewPress = () => {
    AlertPrompt.prompt(t("wallet.namePrompt"), null, (walletName) => {
      createWallet({ walletName });
    });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={wallets}
        renderItem={({ item }) => (
          <WalletSettingsItem wallet={item} canDeleteWallet={canDeleteWallet} />
        )}
        contentContainerStyle={[styles.list, { paddingBottom: contentPaddingBottom }]}
      />
      <FloatingActionButton label={t("wallet.newWallet")} onPress={onAddNewPress} />
      <AppActivityIndicator isLoading={isWalletsLoading || isCreatingLoading} />
    </View>
  );
};

export default WalletSettings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  list: {
    gap: 8,
  },
});
