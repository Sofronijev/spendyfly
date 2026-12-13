import { FlatList, ListRenderItem, StyleSheet, View } from "react-native";
import React, { useMemo } from "react";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FloatingActionButton from "components/FloatingActionButton";
import { useFloatingButtonSpace } from "components/FloatingActionButton/useFloatingButtonSpace";
import TwoOptionSelector from "components/TwoOptionsSelector";
import NullScreen from "components/NullScreen";
import { upcomingPaymentStrings } from "constants/strings";
import { AppStackParamList, UpcomingPaymentsTab } from "navigation/routes";
import { UpcomingPaymentRow, useGetUpcomingPayments } from "app/queries/upcomingPayments";
import { useThemedStyles } from "app/theme/useThemedStyles";
import UpcomingPaymentCard from "./UpcomingPaymentCard";

const TAB_OPTIONS: Record<UpcomingPaymentsTab, { value: UpcomingPaymentsTab; label: string }> = {
  active: { value: "active", label: "Active" },
  archived: { value: "archived", label: "Archived" },
};

type Props = {
  navigation: StackNavigationProp<AppStackParamList, "ManageUpcomingPayments">;
  route: RouteProp<AppStackParamList, "ManageUpcomingPayments">;
};

const keyExtractor = (item: UpcomingPaymentRow) => `${item.id}`;

const UpcomingPaymentsSettings: React.FC<Props> = ({ navigation, route }) => {
  const styles = useThemedStyles(themedStyles);
  const { data } = useGetUpcomingPayments();
  const tab = route.params?.tab ?? "active";
  const { contentPaddingBottom } = useFloatingButtonSpace();

  const filtered = useMemo(
    () => data.filter((row) => (tab === "active" ? row.isActive : !row.isActive)),
    [data, tab],
  );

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
              title='No upcoming payments yet'
              subtitle='Create your first recurring bill or subscription to track it here.'
            />
          ) : (
            <NullScreen
              icon='wallet'
              title='No archived payments'
              subtitle='Archived payments will appear here once you archive them from the details screen.'
            />
          )
        }
      />
      <FloatingActionButton
        label={upcomingPaymentStrings.newPayment}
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
