import React, { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons/static";
import MaterialIcons from "@react-native-vector-icons/material-icons/static";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AppStackParamList } from "navigation/routes";
import Label from "components/Label";
import ShadowBoxView from "components/ShadowBoxView";
import HeaderIcon from "components/Header/HeaderIcon";
import { getCategoryIcon } from "components/CategoryIcon";
import AppActivityIndicator from "components/AppActivityIndicator";
import CustomButton from "components/CustomButton";
import ButtonText from "components/ButtonText";
import colors from "constants/colors";
import { useTranslation } from "react-i18next";
import {
  calendarDateFormat,
  dueDateFormat,
  getFormattedDate,
  relativeDaysLabel,
} from "modules/timeAndDate";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import {
  useClearStaleFlagMutation,
  useDeleteUpcomingPaymentMutation,
  useGetUpcomingPaymentById,
  UpcomingPaymentInstanceRow,
  useGetUpcomingPaymentInstances,
  useHardDeleteUpcomingPaymentMutation,
  useRestoreUpcomingPaymentInstanceMutation,
  useRestoreUpcomingPaymentMutation,
} from "app/queries/upcomingPayments";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import { getScheduleEndMessage, isInstanceMissed } from "../modules/upcomingPaymentStatus";
import { getRecurrenceLabel } from "../modules/recurrenceLabel";
import { splitDetailInstances } from "../modules/splitDetailInstances";
import { formatExpectedAmount } from "../modules/formatPaymentAmount";
import { formatPaidTotal } from "../modules/paidTotal";
import StatusBadge from "components/StatusBadge";
import InstanceRow from "./details/InstanceRow";
import { useSkipInstanceSheet } from "./useSkipInstanceSheet";

const UPCOMING_PREVIEW_COUNT = 5;
const HISTORY_PREVIEW_COUNT = 3;

type Props = {
  navigation: StackNavigationProp<AppStackParamList>;
  route: RouteProp<AppStackParamList, "UpcomingPaymentDetails">;
};

const UpcomingPaymentDetails: React.FC<Props> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const id = route.params.id;
  const styles = useThemedStyles(themeStyles);
  const themeColors = useColors();
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const { data: payment, isLoading: paymentLoading } = useGetUpcomingPaymentById(id);
  const { data: instances, isLoading: instancesLoading } = useGetUpcomingPaymentInstances(id);
  const { deleteUpcomingPayment, isLoading: isDeleting } = useDeleteUpcomingPaymentMutation();
  const { restoreUpcomingPayment, isLoading: isRestoringPayment } =
    useRestoreUpcomingPaymentMutation();
  const { hardDeleteUpcomingPayment, isLoading: isHardDeleting } =
    useHardDeleteUpcomingPaymentMutation();
  const { openSkipSheet, isLoading: isSkipping } = useSkipInstanceSheet(id);
  const { restoreInstance, isLoading: isRestoring } = useRestoreUpcomingPaymentInstanceMutation(id);
  const { clearStaleFlag, isLoading: isClearingStale } = useClearStaleFlagMutation();

  const isArchived = payment ? !payment.isActive : false;
  const {
    next: nextPending,
    upcoming: upcomingRows,
    history: historyRows,
  } = splitDetailInstances(instances, { isArchived });
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const visibleUpcoming = showAllUpcoming
    ? upcomingRows
    : upcomingRows.slice(0, UPCOMING_PREVIEW_COUNT);
  const hiddenUpcomingCount = upcomingRows.length - visibleUpcoming.length;
  const [showAllHistory, setShowAllHistory] = useState(false);
  const visibleHistory = showAllHistory
    ? historyRows
    : historyRows.slice(0, HISTORY_PREVIEW_COUNT);
  const isHistoryTrimmed = visibleHistory.length < historyRows.length;
  const isNextMissed = nextPending ? isInstanceMissed(nextPending) : false;

  const onEdit = useCallback(() => navigation.navigate("UpcomingPayment", { id }), [navigation, id]);

  const onPay = () => {
    if (!nextPending) return;
    navigation.navigate("Transaction", { upcomingPaymentInstanceId: nextPending.id });
  };

  const onPayInstance = (instanceId: number) => {
    navigation.navigate("Transaction", { upcomingPaymentInstanceId: instanceId });
  };

  const onRestoreInstance = (instanceId: number) => {
    restoreInstance(instanceId);
  };

  const onDelete = useCallback(() => {
    if (!payment) return;
    Alert.alert(
      t("upcomingPayment.archiveTitle"),
      t("upcomingPayment.archiveMessage"),
      [
        { text: t("alertButton.cancel") },
        {
          text: t("upcomingPayment.archive"),
          style: "destructive",
          onPress: () =>
            deleteUpcomingPayment(id, {
              onSuccess: () => navigation.goBack(),
            }),
        },
      ],
    );
  }, [payment, deleteUpcomingPayment, id, navigation, t]);

  const onRestore = useCallback(() => {
    restoreUpcomingPayment(id, {
      onSuccess: () => navigation.goBack(),
    });
  }, [restoreUpcomingPayment, id, navigation]);

  const onHardDelete = useCallback(() => {
    if (!payment) return;
    const runDelete = (cascadeTransactions: boolean) =>
      hardDeleteUpcomingPayment(
        { id, cascadeTransactions },
        { onSuccess: () => navigation.goBack() },
      );
    Alert.alert(
      t("upcomingPayment.deleteTitle"),
      t("upcomingPayment.deleteMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        { text: t("upcomingPayment.keepTransactions"), onPress: () => runDelete(false) },
        {
          text: t("upcomingPayment.deleteWithTransactions"),
          style: "destructive",
          onPress: () => runDelete(true),
        },
      ],
    );
  }, [payment, hardDeleteUpcomingPayment, id, navigation, t]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        isArchived ? (
          <View style={styles.headerActions}>
            <HeaderIcon onPress={onRestore}>
              <MaterialCommunityIcons name='restore' size={22} color={colors.white} />
            </HeaderIcon>
            <HeaderIcon onPress={onHardDelete}>
              <Ionicons name='trash-sharp' size={22} color={colors.white} />
            </HeaderIcon>
          </View>
        ) : (
          <View style={styles.headerActions}>
            <HeaderIcon onPress={onEdit}>
              <MaterialIcons name='edit' size={22} color={colors.white} />
            </HeaderIcon>
            <HeaderIcon onPress={onDelete}>
              <Ionicons name='archive' size={22} color={colors.white} />
            </HeaderIcon>
          </View>
        ),
    });
  }, [navigation, isArchived, styles.headerActions, onEdit, onDelete, onRestore, onHardDelete]);

  if (!payment) {
    return <AppActivityIndicator hideScreen isLoading={paymentLoading} />;
  }

  const currency = payment.currencySymbol || payment.currencyCode || "";
  const categoryIcon = getCategoryIcon({
    iconFamily: payment.iconFamily,
    name: payment.iconName,
    color: payment.iconColor,
    iconSize: 32,
  });

  const scheduleParts = [
    getRecurrenceLabel(payment.recurrence, payment.customIntervalValue, payment.customIntervalUnit),
    payment.endDate
      ? t("upcomingPayment.until", { date: getFormattedDate(payment.endDate, calendarDateFormat) })
      : null,
  ].filter(Boolean);
  const amountLabel = formatExpectedAmount(payment.amount, payment.estimatedAmount, {
    delimiter,
    decimal,
    currency,
  });
  const endMessage =
    !nextPending && payment.completed ? getScheduleEndMessage(payment.paidCount) : null;
  const paidTotal = formatPaidTotal(instances, currency, { delimiter, decimal });
  const nextAmountLabel = nextPending
    ? formatExpectedAmount(nextPending.expectedAmount, payment.estimatedAmount, {
        delimiter,
        decimal,
        currency,
      })
    : null;

  const renderInstance = (row: UpcomingPaymentInstanceRow) => (
    <ShadowBoxView key={row.id}>
      <InstanceRow
        row={row}
        isMissed={isInstanceMissed(row)}
        estimatedAmount={payment.estimatedAmount}
        paymentCurrency={currency}
        decimal={decimal}
        delimiter={delimiter}
        onPay={onPayInstance}
        onSkip={openSkipSheet}
        onRestore={onRestoreInstance}
      />
    </ShadowBoxView>
  );

  const header = (
    <>
      <ShadowBoxView style={styles.headerCard}>
        <View style={styles.headerRow}>
          <View style={styles.icon}>{categoryIcon}</View>
          <View style={styles.headerText}>
            <View style={styles.nameRow}>
              <Label numberOfLines={1} style={styles.name}>
                {payment.name}
              </Label>
              {isArchived ? (
                <StatusBadge label={t("upcomingPayment.archived")} tone='muted' />
              ) : payment.staleSince ? (
                <StatusBadge label={t("upcomingPayment.needsReview")} tone='danger' />
              ) : null}
            </View>
            <Label style={styles.category}>{payment.categoryName}</Label>
          </View>
          <View style={styles.amountColumn}>
            <Label style={[styles.amount, amountLabel.isEstimate && styles.amountVariable]}>
              {amountLabel.text}
            </Label>
            {payment.estimatedAmount != null ? (
              <Label style={styles.estimateBasis}>
                {t("upcomingPayment.estimateBasis", { count: payment.estimateSampleCount })}
              </Label>
            ) : null}
          </View>
        </View>
        <View style={styles.schedule}>
          <Label style={styles.scheduleText}>{scheduleParts.join(" · ")}</Label>
          <Label style={styles.scheduleText}>
            {t("upcomingPayment.starts", {
              date: getFormattedDate(payment.firstDueDate, calendarDateFormat),
            })}
          </Label>
        </View>
        {payment.description ? (
          <Label style={styles.description}>{payment.description}</Label>
        ) : null}
      </ShadowBoxView>

      {payment.staleSince && !isArchived ? (
        <ShadowBoxView style={styles.staleCard}>
          <View style={styles.staleTitleRow}>
            <MaterialCommunityIcons
              name='alert-circle-outline'
              size={20}
              color={themeColors.redDark}
            />
            <Label style={styles.staleTitle}>{t("upcomingPayment.staleTitle")}</Label>
          </View>
          <Label style={styles.staleSubtitle}>{t("upcomingPayment.staleMessage")}</Label>
          <View style={styles.actionRow}>
            <CustomButton
              title={t("upcomingPayment.stillUsing")}
              size='small'
              style={styles.actionButton}
              onPress={() => clearStaleFlag(id)}
            />
            <CustomButton
              title={t("upcomingPayment.archive")}
              size='small'
              type='danger'
              outline
              style={styles.actionButton}
              onPress={onDelete}
            />
          </View>
        </ShadowBoxView>
      ) : null}

      {isArchived ? null : (
        <>
          <Label style={styles.sectionHeader}>{t("upcomingPayment.nextDue")}</Label>
          <ShadowBoxView style={styles.section}>
            {nextPending ? (
              <>
                <View style={styles.nextRow}>
                  <View style={styles.nextText}>
                    <View style={styles.nextDateRow}>
                      <Label style={styles.nextDate}>
                        {getFormattedDate(nextPending.dueDate, dueDateFormat)}
                      </Label>
                      {isNextMissed ? (
                        <StatusBadge label={t("upcomingPayment.missed")} tone='danger' />
                      ) : null}
                    </View>
                    <Label style={[styles.nextSub, isNextMissed && styles.nextSubMissed]}>
                      {relativeDaysLabel(nextPending.dueDate)}
                    </Label>
                  </View>
                  <Label
                    style={[
                      styles.nextAmount,
                      nextAmountLabel?.isEstimate && styles.amountVariable,
                    ]}
                  >
                    {nextAmountLabel?.text}
                  </Label>
                </View>
                <View style={styles.actionRow}>
                  <CustomButton
                    title={t("upcomingPayment.pay")}
                    size='small'
                    style={styles.actionButton}
                    onPress={onPay}
                  />
                  <CustomButton
                    title={t("upcomingPayment.skip")}
                    size='small'
                    type='muted'
                    outline
                    style={styles.actionButton}
                    onPress={() => openSkipSheet(nextPending.id)}
                  />
                </View>
              </>
            ) : endMessage ? (
              <View style={styles.finished}>
                <Label style={styles.finishedTitle}>{endMessage.title}</Label>
                <Label style={styles.finishedSubtitle}>{endMessage.subtitle}</Label>
              </View>
            ) : (
              <Label style={styles.mutedText}>{t("upcomingPayment.noPendingPayment")}</Label>
            )}
          </ShadowBoxView>
        </>
      )}

      {!isArchived && upcomingRows.length > 0 ? (
        <>
          <Label style={styles.sectionHeader}>{t("upcomingPayment.upcomingInstances")}</Label>
          <View style={styles.instanceList}>
            {visibleUpcoming.map(renderInstance)}
            {hiddenUpcomingCount > 0 ? (
              <ButtonText
                title={t("upcomingPayment.showMore", { count: hiddenUpcomingCount })}
                onPress={() => setShowAllUpcoming(true)}
              />
            ) : null}
          </View>
        </>
      ) : null}

      <Label style={styles.sectionHeader}>{t("upcomingPayment.history")}</Label>
      {paidTotal ? (
        <Label style={styles.paidTotal}>
          {paidTotal.total}
          {paidTotal.elsewhere ? (
            <Label style={styles.paidElsewhere}>{` · ${paidTotal.elsewhere}`}</Label>
          ) : null}
        </Label>
      ) : null}
    </>
  );

  const empty = (
    <View style={styles.emptyCard}>
      <MaterialIcons name='history' size={28} color={themeColors.muted} />
      <Label style={styles.emptyTitle}>{t("upcomingPayment.noHistory")}</Label>
      <Label style={styles.emptySubtitle}>
        {t("upcomingPayment.historyEmptySubtitle")}
      </Label>
    </View>
  );

  return (
    <>
      <FlatList
        style={styles.container}
        contentContainerStyle={styles.content}
        data={visibleHistory}
        keyExtractor={(row) => row.id.toString()}
        renderItem={({ item }) => renderInstance(item)}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          isHistoryTrimmed ? (
            <ButtonText
              title={t("upcomingPayment.showAll", { count: historyRows.length })}
              onPress={() => setShowAllHistory(true)}
            />
          ) : undefined
        }
      />
      <AppActivityIndicator
        hideScreen
        isLoading={
          isDeleting ||
          isHardDeleting ||
          isRestoringPayment ||
          isSkipping ||
          isRestoring ||
          isClearingStale ||
          instancesLoading
        }
      />
    </>
  );
};

export default UpcomingPaymentDetails;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: 16,
      gap: 8,
      paddingBottom: 40,
    },
    headerActions: {
      flexDirection: "row",
    },
    headerCard: {
      padding: 14,
      gap: 6,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    icon: {
      width: 44,
      alignItems: "center",
    },
    headerText: {
      flex: 1,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      columnGap: 8,
      rowGap: 2,
    },
    name: {
      fontSize: 18,
      fontWeight: "bold",
      flexShrink: 1,
    },
    staleCard: {
      marginTop: 12,
      padding: 14,
      gap: 8,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.redDark,
    },
    staleTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    staleTitle: {
      fontSize: 15,
      fontWeight: "600",
    },
    staleSubtitle: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    category: {
      fontSize: 13,
      color: theme.colors.muted,
      marginTop: 2,
    },
    amount: {
      fontSize: 16,
      fontWeight: "bold",
      textAlign: "right",
    },
    amountColumn: {
      alignItems: "flex-end",
      maxWidth: "45%",
    },
    amountVariable: {
      color: theme.colors.grey,
    },
    estimateBasis: {
      fontSize: 11,
      textAlign: "right",
      color: theme.colors.muted,
      marginTop: 2,
    },
    description: {
      fontSize: 13,
      color: theme.colors.muted,
      marginTop: 4,
    },
    sectionHeader: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.muted,
      marginTop: 16,
      marginBottom: 4,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    section: {
      padding: 14,
      gap: 8,
    },
    nextRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    nextText: {
      flex: 1,
    },
    nextDateRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      columnGap: 8,
      rowGap: 2,
    },
    nextDate: {
      fontSize: 16,
      fontWeight: "600",
    },
    nextSub: {
      fontSize: 13,
      color: theme.colors.muted,
      marginTop: 2,
    },
    nextSubMissed: {
      color: theme.colors.redDark,
    },
    nextAmount: {
      fontSize: 16,
      fontWeight: "bold",
    },
    actionRow: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },
    actionButton: {
      flex: 1,
    },
    instanceList: {
      gap: 8,
    },
    mutedText: {
      color: theme.colors.muted,
      fontStyle: "italic",
    },
    schedule: {
      paddingLeft: 56,
      gap: 2,
    },
    scheduleText: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    paidTotal: {
      fontSize: 14,
      fontWeight: "600",
      marginBottom: 4,
    },
    paidElsewhere: {
      fontSize: 13,
      fontWeight: "400",
      color: theme.colors.muted,
    },
    finished: {
      alignItems: "center",
      gap: 4,
      paddingVertical: 4,
    },
    finishedTitle: {
      fontSize: 16,
      fontWeight: "600",
    },
    finishedSubtitle: {
      fontSize: 13,
      color: theme.colors.muted,
      textAlign: "center",
    },
    emptyCard: {
      padding: 20,
      borderRadius: 10,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.muted,
      backgroundColor: theme.colors.cardInner,
      alignItems: "center",
      gap: 6,
    },
    emptyTitle: {
      fontSize: 15,
      fontWeight: "600",
    },
    emptySubtitle: {
      fontSize: 13,
      color: theme.colors.muted,
      textAlign: "center",
    },
  });
