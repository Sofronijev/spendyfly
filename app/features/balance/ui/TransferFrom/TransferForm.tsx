import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useMountTime } from "modules/useMountTime";
import { useFormik } from "formik";
import DatePickerInput from "app/features/balance/ui/TransactionForm/DatePickerInput";
import InputErrorLabel from "components/InputErrorLabel";
import WalletPicker from "app/features/balance/ui/TransactionForm/WalletPicker";
import CustomButton from "components/CustomButton";
import colors from "constants/colors";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { AppStackParamList } from "navigation/routes";
import Label from "components/Label";
import { useTranslation } from "react-i18next";
import { useGetWalletsWithBalance, WalletType } from "app/queries/wallets";
import {
  formatInitialTransferEditData,
  selectTransferWallet,
  transactionValidationSchema,
  TransferFromInputs,
} from "../../modules/transfer";
import {
  useAddTransferMutation,
  useDeleteTransferMutation,
  useEditTransferMutation,
  useGetTransferByIdQuery,
} from "app/queries/transfers";
import HeaderIcon from "components/Header/HeaderIcon";
import AppActivityIndicator from "components/AppActivityIndicator";
import { sameCurrency } from "modules/currency";
import { formatIsoDate } from "modules/timeAndDate";
import AmountInput from "../AmountInput";
import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const getWalletById = (wallets: WalletType[], walletId: number | null) =>
  wallets.find((wallet) => wallet.walletId === walletId);

const TransferForm: React.FC = () => {
  const { t } = useTranslation();
  const [hasSubmittedForm, setHasSubmittedForm] = useState(false);
  const { params } = useRoute<RouteProp<AppStackParamList, "TransferForm">>();
  const { walletId, editTransferId } = params;
  const { addTransfer } = useAddTransferMutation();
  const { editTransfer } = useEditTransferMutation();
  const { deleteTransfer } = useDeleteTransferMutation();
  const navigation = useNavigation();
  const { data: wallets } = useGetWalletsWithBalance();
  const { data: editTransferData, isLoading: isFetchingEditData } =
    useGetTransferByIdQuery(editTransferId);
  const today = useMountTime();
  const { openSheet } = useActionSheet();
  const styles = useThemedStyles(themeStyles);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (!editTransferData) return;

    const onDelete = () => {
      const { id, fromTransactionId, toTransactionId } = editTransferData;
      if (!fromTransactionId || !toTransactionId) return;
      deleteTransfer({ transferId: id, fromTransactionId, toTransactionId });
      navigation.goBack();
    };

    navigation.setOptions({
      title: t("transfer.editTransfer"),
      headerRight: () => (
        <HeaderIcon onPress={onDelete}>
          <Ionicons name='trash-sharp' size={24} color={colors.white} />
        </HeaderIcon>
      ),
    });
  }, [editTransferData, deleteTransfer, navigation, t]);

  const onTransferSubmit = async (values: TransferFromInputs) => {
    Keyboard.dismiss();
    const transferData = {
      date: values.date,
      walletIdFrom: Number(values.walletIdFrom),
      amountFrom: -Math.abs(Number(values.amountFrom)),
      walletIdTo: Number(values.walletIdTo),
      amountTo: Math.abs(Number(values.amountTo)),
    };

    if (
      editTransferData &&
      editTransferData.fromTransactionId &&
      editTransferData.toTransactionId
    ) {
      const { id, fromTransactionId, toTransactionId } = editTransferData;
      editTransfer({
        ...transferData,
        fromTransactionId: fromTransactionId,
        toTransactionId: toTransactionId,
        transferId: id,
      });
    } else {
      addTransfer(transferData);
    }
    navigation.goBack();
  };

  const { values, setFieldValue, setValues, handleSubmit, errors } =
    useFormik<TransferFromInputs>({
      initialValues: editTransferData
        ? formatInitialTransferEditData(editTransferData)
        : {
            date: formatIsoDate(today),
            amountTo: 0,
            amountFrom: 0,
            walletIdTo: "",
            walletIdFrom: `${walletId}`,
          },
      validationSchema: transactionValidationSchema,
      validateOnChange: hasSubmittedForm,
      onSubmit: (values) => onTransferSubmit(values),
      enableReinitialize: true,
    });
  const walletFrom = getWalletById(wallets, +values.walletIdFrom);
  const walletTo = getWalletById(wallets, +values.walletIdTo);

  const isDifferentCurrency =
    walletTo && !sameCurrency(walletFrom?.currencyCode, walletTo.currencyCode);

  const onDateChange = (date: string) => {
    setFieldValue("date", date);
  };

  const onWalletSelect = (field: "walletIdFrom" | "walletIdTo") => (walletId: number) => {
    setValues(selectTransferWallet(values, field, walletId, wallets));
  };

  const onSubmit = () => {
    setHasSubmittedForm(true);
    handleSubmit();
  };

  const openNumericKeyboard = (onSetAmount: (amount: number) => void, initialValue: number) => {
    Keyboard.dismiss();
    openSheet({
      type: SHEETS.NUMERIC_KEYBOARD,
      props: { onSetAmount, initialValue, showOperators: true },
    });
  };

  const onSetAmountFrom = (amount: number) => {
    setFieldValue("amountFrom", amount);
    if (!isDifferentCurrency) {
      setFieldValue("amountTo", amount);
    }
  };

  const onSetAmountTo = (amount: number) => {
    setFieldValue("amountTo", amount);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: bottom }}>
        <View style={styles.inputContainer}>
          <DatePickerInput date={new Date(values.date)} onDateSelect={onDateChange} />
          <View>
            <Label style={styles.transferText}>{t("transfer.transferFrom")}</Label>
            <WalletPicker
              wallets={wallets}
              selected={+values.walletIdFrom}
              onSelect={onWalletSelect("walletIdFrom")}
            />
          </View>
          <View>
            <Label style={styles.transferText}>{t("transfer.transferTo")}</Label>
            <WalletPicker
              wallets={wallets}
              selected={+values.walletIdTo}
              onSelect={onWalletSelect("walletIdTo")}
            />
          </View>
          <AmountInput
            onPress={() => openNumericKeyboard(onSetAmountFrom, values.amountFrom)}
            amount={values.amountFrom}
            walletCurrency={walletFrom?.currencySymbol || walletFrom?.currencyCode}
            placeholder={isDifferentCurrency ? t("transfer.amountFrom") : t("transfer.enterAmount")}
          />
          {isDifferentCurrency && (
            <AmountInput
              onPress={() => openNumericKeyboard(onSetAmountTo, values.amountTo)}
              amount={values.amountTo}
              walletCurrency={walletTo?.currencySymbol || walletTo?.currencyCode}
              placeholder={t("transfer.amountTo")}
            />
          )}
        </View>
        {isDifferentCurrency && (
          <Label style={styles.differentCurrency}>{t("transfer.currencyMismatch")}</Label>
        )}
        <InputErrorLabel
          text={errors.amountTo || errors.amountFrom}
          isVisible={!!errors.amountTo || !!errors.amountFrom}
        />
        <InputErrorLabel
          text={errors.walletIdFrom || errors.walletIdTo}
          isVisible={!!errors.walletIdFrom || !!errors.walletIdTo}
        />
        <CustomButton title={t("common.save")} onPress={onSubmit} style={styles.submitBtn} />
      </ScrollView>
      <AppActivityIndicator isLoading={isFetchingEditData} hideScreen />
    </KeyboardAvoidingView>
  );
};

export default TransferForm;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.colors.background },
    container: {
      paddingHorizontal: 16,
      paddingTop: 20,
      flex: 1,
    },
    inputContainer: {
      gap: 20,
    },
    transferText: {
      fontWeight: "bold",
      paddingBottom: 4,
    },
    submitBtn: {
      marginTop: 20,
    },
    differentCurrency: {
      paddingTop: 5,
      color: theme.colors.muted,
      fontSize: 13,
      textAlign: "justify",
    },
  });
