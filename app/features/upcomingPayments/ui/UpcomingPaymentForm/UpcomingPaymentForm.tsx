import { Alert, Keyboard, Pressable, StyleSheet, View } from "react-native";
import { pressableOpacityStyle } from "modules/pressable";
import React, { useState } from "react";
import { useMountTime } from "modules/useMountTime";
import { useFormik } from "formik";
import StyledLabelInput from "components/StyledLabelInput";
import InputErrorLabel from "components/InputErrorLabel";
import DatePickerInput from "app/features/balance/ui/TransactionForm/DatePickerInput";
import MaterialIcons from "@react-native-vector-icons/material-icons/static";
import { calendarDateFormat, formatIsoDate, getFormattedDate } from "modules/timeAndDate";
import AppActivityIndicator from "components/AppActivityIndicator";
import { StackNavigationProp } from "@react-navigation/stack";
import { AppStackParamList } from "navigation/routes";
import {
  UpcomingPaymentFormInputs,
  upcomingPaymentValidationSchema,
} from "../../modules/upcomingPaymentFormValidation";
import { RouteProp } from "@react-navigation/native";
import CustomButton from "components/CustomButton";
import RepetitionPicker from "./fields/RepetitionPicker";
import EndDatePicker from "./fields/EndDatePicker";
import InlineNoticeBox from "components/InlineNoticeBox";
import { getCategoryIcon } from "components/CategoryIcon";
import { useGetSelectedWalletQuery, useGetWalletsWithBalance } from "app/queries/wallets";
import {
  useAddUpcomingPaymentMutation,
  useGetUpcomingPaymentById,
  useUpdateUpcomingPaymentMutation,
} from "app/queries/upcomingPayments";
import { deriveEditInitialValues } from "../../modules/deriveEditInitialValues";
import { scheduleChangeMessage } from "../../modules/scheduleChange";
import { getTodayIsoThreshold } from "../../modules/upcomingPaymentStatus";
import { alertButtonStrings, upcomingPaymentStrings } from "constants/strings";
import { CurrencyType } from "app/currencies/currencies";
import { ScrollView } from "react-native-gesture-handler";
import Label from "components/Label";
import TypeSelector from "app/features/balance/ui/TransactionForm/TypeSelector";
import { useGetCategories } from "app/queries/categories";
import ShadowBoxView from "components/ShadowBoxView";
import AmountInput from "app/features/balance/ui/AmountInput";
import { useActionSheet } from "components/ActionSheet/ActionSheetContext";
import { SHEETS } from "components/ActionSheet/ActionSheetManager";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Type } from "db";

type Props = {
  navigation: StackNavigationProp<AppStackParamList>;
  route: RouteProp<AppStackParamList, "UpcomingPayment">;
};

const UpcomingPaymentForm: React.FC<Props> = ({ navigation, route }) => {
  const editId = route.params?.id;
  const isEditMode = !!editId;
  const [hasSubmittedForm, setHasSubmittedForm] = useState(false);
  const { data: selectedWallet } = useGetSelectedWalletQuery();
  const { data: wallets } = useGetWalletsWithBalance();
  const { categoriesById } = useGetCategories();
  const { addUpcomingPayment, isLoading: isSaving } = useAddUpcomingPaymentMutation();
  const { updateUpcomingPayment, isLoading: isUpdating } = useUpdateUpcomingPaymentMutation();
  const { data: editPayment, isLoading: isLoadingEdit } = useGetUpcomingPaymentById(editId);
  const historyCount = editPayment?.historyCount ?? 0;
  const isLocked = isEditMode && historyCount > 0;
  const isSubmitting = isSaving || isUpdating;
  const isInitialDataReady = isEditMode ? !isLoadingEdit && !!editPayment : !!selectedWallet;

  const walletCurrencyMap = new Map<string, { currencyCode: string; currencySymbol: string }>();
  for (const w of wallets) {
    if (!w.currencyCode) continue;
    if (!walletCurrencyMap.has(w.currencyCode)) {
      walletCurrencyMap.set(w.currencyCode, {
        currencyCode: w.currencyCode,
        currencySymbol: w.currencySymbol ?? "",
      });
    }
  }
  const walletCurrencies = Array.from(walletCurrencyMap.values());
  const hasMultipleCurrencies = walletCurrencies.length > 1;
  const today = useMountTime();
  const { openSheet } = useActionSheet();
  const styles = useThemedStyles(themeStyles);
  const { bottom } = useSafeAreaInsets();
  const { primary } = useColors();

  const onUpcomingSubmit = async (values: UpcomingPaymentFormInputs) => {
    Keyboard.dismiss();
    if (!values.category?.id) return;

    const payload = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      amount: values.amount > 0 ? values.amount : null,
      categoryId: values.category.id,
      typeId: values.type?.id ?? null,
      currencyCode: values.currencyCode,
      currencySymbol: values.currencySymbol,
      firstDueDate: values.date,
      endDate: values.endDate,
      recurrence: values.recurrence,
      customIntervalValue:
        values.recurrence === "custom" ? values.customIntervalValue : null,
      customIntervalUnit:
        values.recurrence === "custom" ? values.customIntervalUnit : null,
    };

    if (isEditMode) {
      const save = () =>
        updateUpcomingPayment(
          { id: editId as number, values: payload },
          { onSuccess: () => navigation.goBack() }
        );
      const message = editPayment
        ? scheduleChangeMessage(editPayment, payload, getTodayIsoThreshold())
        : null;
      if (!message) {
        save();
        return;
      }
      Alert.alert(upcomingPaymentStrings.scheduleChangeTitle, message, [
        { text: alertButtonStrings.cancel, style: "cancel" },
        { text: upcomingPaymentStrings.save, onPress: save },
      ]);
    } else {
      addUpcomingPayment(payload, {
        onSuccess: () =>
          route.params?.fromManage
            ? navigation.popTo("ManageUpcomingPayments", { tab: "active" })
            : navigation.goBack(),
      });
    }
  };

  const initialValues: UpcomingPaymentFormInputs =
    isEditMode && editPayment
      ? deriveEditInitialValues(editPayment, categoriesById)
      : {
          date: formatIsoDate(today),
          amount: 0,
          description: "",
          category: null,
          type: null,
          currencyCode: selectedWallet?.currencyCode ?? "",
          currencySymbol: selectedWallet?.currencySymbol ?? "",
          name: "",
          recurrence: "monthly",
          customIntervalValue: null,
          customIntervalUnit: null,
          endDate: null,
        };

  const { values, setFieldValue, errors, handleSubmit, handleChange } =
    useFormik<UpcomingPaymentFormInputs>({
      initialValues,
      validationSchema: upcomingPaymentValidationSchema,
      validateOnChange: hasSubmittedForm,
      onSubmit: onUpcomingSubmit,
      enableReinitialize: true,
    });

  if (!isInitialDataReady) {
    return <AppActivityIndicator hideScreen isLoading />;
  }

  const walletCurrency = values.currencySymbol || values.currencyCode;

  const typeOptions = values.category?.id ? (categoriesById[values.category.id]?.types ?? []) : [];

  const onSelectCategory = async (categoryId: number) => {
    const category = categoriesById[categoryId];
    await setFieldValue("category", category);
    await setFieldValue("type", null, hasSubmittedForm);
  };

  const showCategoriesSheet = () => {
    Keyboard.dismiss();
    openSheet({
      type: SHEETS.CATEGORY_PICKER,
      props: {
        onSelect: onSelectCategory,
        initialSelected: values.category?.id,
        forForm: true,
        excludeIncome: true,
      },
    });
  };

  const onSetAmount = (amount: number) => {
    setFieldValue("amount", amount, hasSubmittedForm);
    if (!values.category?.id) {
      showCategoriesSheet();
    }
  };

  const showAmountSheet = () => {
    Keyboard.dismiss();
    openSheet({
      type: SHEETS.NUMERIC_KEYBOARD,
      props: {
        onSetAmount: onSetAmount,
        initialValue: values.amount,
        showOperators: true,
      },
    });
  };

  const onSelectType = (type: Type | undefined) => {
    setFieldValue("type", type);
  };

  const onDateChange = (date: string) => {
    setFieldValue("date", date);
  };

  const onCurrencySelect = (currency: CurrencyType | null) => {
    setFieldValue("currencyCode", currency?.currencyCode ?? "");
    setFieldValue("currencySymbol", currency?.symbol ?? "");
  };

  const showCurrencySheet = () => {
    Keyboard.dismiss();
    openSheet({
      type: SHEETS.CURRENCY_PICKER,
      props: {
        onSelect: onCurrencySelect,
        selectedCurrencyCode: values.currencyCode || null,
        allowedCurrencyCodes: walletCurrencies.map((c) => c.currencyCode),
      },
    });
  };

  const onSubmit = () => {
    setHasSubmittedForm(true);
    handleSubmit();
  };

  const getCategoryInputIcon = values.category ? (
    getCategoryIcon({
      color: values.category.iconColor,
      iconFamily: values.category.iconFamily,
      name: values.category.iconName,
      iconSize: 40,
    })
  ) : (
    <MaterialIcons name='category' size={40} color={primary} />
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: bottom }}
      keyboardShouldPersistTaps='always'
    >
      <View style={styles.inputsContainer}>
        <View style={styles.input}>
          <StyledLabelInput
            placeholder='Name (e.g. Rent, Netflix)'
            maxLength={255}
            value={values.name}
            onChangeText={handleChange("name")}
          />
          <InputErrorLabel text={errors.name} isVisible={!!errors.name} />
        </View>
        <View style={[styles.input, styles.amountRow]}>
          <AmountInput
            onPress={showAmountSheet}
            style={styles.amountInput}
            amount={values.amount}
            walletCurrency={walletCurrency}
          />
          {hasMultipleCurrencies && (
            <View
              style={[styles.currencyBox, isLocked && styles.lockedWrapper]}
              pointerEvents={isLocked ? "none" : "auto"}
            >
              <ShadowBoxView style={[styles.currencyBox, styles.paddingVertical]}>
                <Pressable
                  onPress={showCurrencySheet}
                  style={pressableOpacityStyle(styles.currencyPressable)}
                >
                  <Label
                    numberOfLines={1}
                    style={[styles.currencyLabel, !values.currencyCode && styles.placeHolder]}
                  >
                    {values.currencyCode
                      ? values.currencySymbol || values.currencyCode
                      : "Currency"}
                  </Label>
                </Pressable>
              </ShadowBoxView>
            </View>
          )}
        </View>
        <Label style={styles.amountHelper}>
          Leave empty to enter the amount when each payment is due
        </Label>
        <View style={styles.horizontalInset}>
          {isLocked && hasMultipleCurrencies && (
            <InlineNoticeBox text='Currency is locked because this payment has recorded history. Changing it would mix currencies across paid transactions.' />
          )}
          {hasMultipleCurrencies && (
            <InputErrorLabel text={errors.currencyCode} isVisible={!!errors.currencyCode} />
          )}
          <InputErrorLabel text={errors.amount} isVisible={!!errors.amount} />
        </View>
        <ShadowBoxView style={[styles.input, styles.paddingVertical]}>
          <Pressable onPress={showCategoriesSheet} style={pressableOpacityStyle(styles.flexRow)}>
            <View style={styles.icon}>{getCategoryInputIcon}</View>
            <Label style={[styles.label, !values.category?.name && styles.placeHolder]}>
              {values.category?.name ?? "Select category"}
            </Label>
          </Pressable>
          {values.category?.id && (
            <TypeSelector
              categoryId={values.category?.id}
              types={typeOptions}
              onSelect={onSelectType}
              selected={values.type?.id}
              showAddNewButton
            />
          )}
        </ShadowBoxView>
        <View style={styles.horizontalInset}>
          <InputErrorLabel text={errors.category} isVisible={!!errors.category} />
          <InputErrorLabel text={errors.type} isVisible={!!errors.type} />
        </View>
        <StyledLabelInput
          placeholder='Note (optional)'
          style={styles.input}
          maxLength={300}
          value={values.description}
          onChangeText={handleChange("description")}
        />
        <View style={styles.inputNoInset}>
          <RepetitionPicker
            recurrence={values.recurrence}
            onRecurrenceChange={(value) => {
              setFieldValue("recurrence", value);
              if (value === "none") setFieldValue("endDate", null);
            }}
            customIntervalValue={values.customIntervalValue}
            onCustomIntervalValueChange={(value) => setFieldValue("customIntervalValue", value)}
            customIntervalUnit={values.customIntervalUnit}
            onCustomIntervalUnitChange={(value) => setFieldValue("customIntervalUnit", value)}
          />
          <View style={styles.horizontalInset}>
            <InputErrorLabel
              text={errors.customIntervalValue as string | undefined}
              isVisible={!!errors.customIntervalValue}
            />
            <InputErrorLabel
              text={errors.customIntervalUnit as string | undefined}
              isVisible={!!errors.customIntervalUnit}
            />
          </View>
        </View>
        <View style={styles.input}>
          <Label style={styles.heading}>Start date</Label>
          {isLocked ? (
            <View style={styles.lockedDate}>
              <MaterialIcons name='lock-outline' size={18} color={primary} />
              <Label style={styles.lockedDateText}>
                {getFormattedDate(values.date, calendarDateFormat)}
              </Label>
            </View>
          ) : (
            <DatePickerInput
              date={new Date(values.date ?? undefined)}
              onDateSelect={onDateChange}
              hideTime
            />
          )}
          {isLocked && (
            <InlineNoticeBox text='Start date is locked because this payment has recorded history. It anchors the recurrence — changing it would invalidate past due dates.' />
          )}
        </View>
        {isEditMode && !isLocked && values.recurrence !== "none" && (
          <View style={styles.input}>
            <InlineNoticeBox
              text='Changes to repetition or interval apply to future instances only. Past paid instances are unchanged.'
              tone='info'
            />
          </View>
        )}
        {values.recurrence !== "none" && (
          <View style={styles.input}>
            <EndDatePicker
              endDate={values.endDate}
              onChange={(value) => setFieldValue("endDate", value)}
              minimumDate={new Date(values.date)}
            />
            <InputErrorLabel text={errors.endDate} isVisible={!!errors.endDate} />
          </View>
        )}
        <CustomButton title='Save' onPress={onSubmit} style={styles.button} />
      </View>
      <AppActivityIndicator hideScreen isLoading={isSubmitting} />
    </ScrollView>
  );
};

export default UpcomingPaymentForm;

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingTop: 20,
      marginBottom: 20,
    },
    inputsContainer: {
      marginBottom: 40,
    },
    horizontalInset: {
      paddingHorizontal: 16,
    },
    inputNoInset: {
      marginTop: 12,
    },
    heading: {
      fontSize: 15,
      fontWeight: "500",
      color: theme.colors.muted,
      paddingBottom: 8,
    },
    flexRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 8,
    },
    input: {
      marginTop: 12,
      marginHorizontal: 16,
    },
    variableAmount: {
      marginTop: 4,
    },
    button: {
      marginTop: 20,
      marginHorizontal: 16,
    },
    paddingVertical: {
      paddingVertical: 10,
    },
    amountRow: {
      flexDirection: "row",
      alignItems: "stretch",
      gap: 8,
    },
    currencyBox: {
      flex: 1,
      justifyContent: "center",
    },
    currencyPressable: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 8,
    },
    currencyLabel: {
      fontSize: 16,
      fontWeight: "500",
    },
    amountInput: {
      flex: 3,
    },
    amountHelper: {
      fontSize: 12,
      color: theme.colors.text,
      paddingTop: 6,
      marginHorizontal: 16,
    },
    icon: {
      width: 45,
      marginRight: 8,
    },
    label: { fontSize: 20, flex: 1, fontWeight: "500" },
    placeHolder: { color: theme.colors.placeholder },
    lockedWrapper: { opacity: 0.55 },
    lockedDate: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 6,
    },
    lockedDateText: {
      fontSize: 16,
      fontWeight: "500",
    },
  });
