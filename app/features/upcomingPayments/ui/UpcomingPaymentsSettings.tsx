import { FlatList, ListRenderItem, StyleSheet, View } from "react-native";
import React from "react";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FloatingActionButton from "components/FloatingActionButton";
import { useFloatingButtonSpace } from "components/FloatingActionButton/useFloatingButtonSpace";
import TwoOptionSelector from "components/TwoOptionsSelector";
import NullScreen from "components/NullScreen";
import { useTranslation } from "react-i18next";
import { t } from "app/i18n";
import { AppStackParamList, UpcomingPaymentsTab } from "navigation/routes";
import { UpcomingPaymentRow, useGetUpcomingPayments } from "app/queries/upcomingPayments";
import { useThemedStyles } from "app/theme/useThemedStyles";
import UpcomingPaymentCard from "./UpcomingPaymentCard";

const TAB_OPTIONS: Record<UpcomingPaymentsTab, { value: UpcomingPaymentsTab; label: string }> = {
  active: { value: "active", label: t("upcomingPayment.active") },
  archived: { value: "archived", label: t("upcomingPayment.archived") },
};

type Props = {
  navigation: StackNavigationProp<AppStackParamList, "ManageUpcomingPayments">;
  route: RouteProp<AppStackParamList, "ManageUpcomingPayments">;
};

const keyExtractor = (item: UpcomingPaymentRow) => `${item.id}`;

const UpcomingPaymentsSettings: React.FC<Props> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(themedStyles);
  const { data } = useGetUpcomingPayments();
  const tab = route.params?.tab ?? "active";
  const { contentPaddingBottom } = useFloatingButtonSpace();

  const filtered = data.filter((row) => (tab === "active" ? row.isActive : !row.isActive));

  const renderItem: ListRenderItem<UpcomingPaymentRow> = ({ item }) => (
    <UpcomingPaymentCard
      row={item}
      onPress={() => navigation.navigate("UpcomingPaymentDetails", { id: item.id })}
    />
  );

  return (
    <View style={styles.screen}>
      <View style={styles.tabs}>
        <TwoOptionSelector
          left={TAB_OPTIONS.active}
          right={TAB_OPTIONS.archived}
          selected={tab}
          onChange={(next) => navigation.setParams({ tab: next })}
        />
      </View>
      <FlatList
        contentContainerStyle={[styles.container, { paddingBottom: contentPaddingBottom }]}
        data={filtered}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          tab === "active" ? (
            <NullScreen
              icon='wallet'
              title={t("upcomingPayment.emptyActive.title")}
              subtitle={t("upcomingPayment.emptyActive.subtitle")}
            />
          ) : (
            <NullScreen
              icon='wallet'
              title={t("upcomingPayment.emptyArchived.title")}
              subtitle={t("upcomingPayment.emptyArchived.subtitle")}
            />
          )
        }
      />
      <FloatingActionButton
        label={t("upcomingPayment.newPayment")}
        onPress={() => navigation.navigate("UpcomingPayment", { fromManage: true })}
      />
    </View>
  );
};

export default UpcomingPaymentsSettings;

const themedStyles = () =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      gap: 8,
    },
    screen: {
      flex: 1,
    },
    tabs: {
      marginHorizontal: 16,
      marginTop: 12,
    },
  });
