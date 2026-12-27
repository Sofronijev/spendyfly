import React, { FC, PropsWithChildren, useRef, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  appendDecimal,
  appendDigit,
  appendOperator,
  evaluateAmountInput,
} from "modules/calculator";
import baseColors from "constants/colors";
import SheetModal from "../components/SheetModal";
import Label from "components/Label";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import CustomButton from "components/CustomButton";
import FontAwesome5, {
  FontAwesome5SolidIconName,
} from "@react-native-vector-icons/fontawesome5/static";
import { useTranslation } from "react-i18next";
import SheetHeader from "../components/SheetHeader";
import { tapHaptic } from "modules/haptics";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { AppTheme, useColors, useThemedStyles } from "app/theme/useThemedStyles";

type Props = {
  onSetAmount: (amount: number) => void;
  initialValue?: number;
  onDismiss?: () => void;
  title?: string;
  subtitle?: string;
  showOperators?: boolean;
};

const Button: FC<PropsWithChildren<{ onPress: () => void; showOperators?: boolean }>> = ({
  children,
  onPress,
  showOperators,
}) => {
  const width = showOperators ? "25%" : "33.33%";
  const styles = useThemedStyles(themeStyles);

  return (
    <TouchableOpacity onPress={onPress} style={[styles.buttonContainer, { width }]}>
      {children}
    </TouchableOpacity>
  );
};

const formatSingle = (rawValue: string, thousandsSeparator: string, decimalSeparator: string) => {
  if (!rawValue) return "0";

  const hasDecimal = rawValue.includes(decimalSeparator);
  const [intPart, decPart] = rawValue.split(decimalSeparator);

  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);

  if (!hasDecimal) return formattedInt;

  return decPart !== undefined
    ? `${formattedInt}${decimalSeparator}${decPart}`
    : `${formattedInt}${decimalSeparator}`;
};

const formatNumber = (rawValue: string, thousandsSeparator: string, decimalSeparator: string) => {
  const numbers = rawValue.split(/([+\-*/])/g).filter((value) => value !== "");
  return (
    numbers
      .map((number) => {
        if (/^[+\-*/]$/.test(number)) return number;
        return formatSingle(number, thousandsSeparator, decimalSeparator);
      })
      .join("") || 0
  );
};

const NumericKeyboard: FC<Props> = ({
  onSetAmount,
  initialValue,
  onDismiss,
  title,
  subtitle,
  showOperators,
}) => {
  const { t } = useTranslation();
  const sheetRef = useRef<BottomSheetModalMethods | null>(null);
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const styles = useThemedStyles(themeStyles);
  const colors = useColors();

  const setInitialValue = (value: number | undefined) =>
    value ? `${value}`.replace(".", decimal) : "";

  const [input, setInput] = useState<string>(setInitialValue(initialValue));
  const [prevInitialValue, setPrevInitialValue] = useState(initialValue);
  const [failedSave, setFailedSave] = useState<{ input: string; message: string } | null>(null);
  // The message goes away as soon as the input changes
  const saveError = failedSave?.input === input ? failedSave.message : undefined;

  if (initialValue !== prevInitialValue) {
    setPrevInitialValue(initialValue);
    setInput(setInitialValue(initialValue));
  }

  const onNumberPress = (value: string) => {
    tapHaptic();
    setInput((prev) => appendDigit(prev, value, decimal));
  };

  const addOperator = (operator: string) => {
    tapHaptic();
    setInput((prev) => appendOperator(prev, operator));
  };

  const onBackSpace = () => {
    tapHaptic();
    setInput((prev) => prev.slice(0, -1));
  };

  const onDecimal = () => {
    tapHaptic();
    setInput((prev) => appendDecimal(prev, decimal));
  };

  const onSave = () => {
    const result = evaluateAmountInput(input, decimal);
    if ("error" in result) {
      setFailedSave({ input, message: t(`numericKeyboard.${result.error}`) });
      return;
    }

    sheetRef?.current?.close();
    onSetAmount(result.amount);
  };

  const rawButtons: { label?: string; icon?: FontAwesome5SolidIconName; onPress: () => void }[] = [
    { label: "1", onPress: () => onNumberPress("1") },
    { label: "2", onPress: () => onNumberPress("2") },
    { label: "3", onPress: () => onNumberPress("3") },
    { icon: "plus", onPress: () => addOperator("+") },

    { label: "4", onPress: () => onNumberPress("4") },
    { label: "5", onPress: () => onNumberPress("5") },
    { label: "6", onPress: () => onNumberPress("6") },
    { icon: "minus", onPress: () => addOperator("-") },

    { label: "7", onPress: () => onNumberPress("7") },
    { label: "8", onPress: () => onNumberPress("8") },
    { label: "9", onPress: () => onNumberPress("9") },
    { icon: "times", onPress: () => addOperator("*") },

    { label: ",", onPress: () => onDecimal() },
    { label: "0", onPress: () => onNumberPress("0") },
    { icon: "backspace", onPress: () => onBackSpace() },
    { icon: "divide", onPress: () => addOperator("/") },
  ];

  const buttons = Array.from({ length: 4 }, (_, i) => rawButtons.slice(i * 4, i * 4 + 4));

  const renderButton = (icon?: FontAwesome5SolidIconName, label?: string) => {
    if (icon) {
      return (
        <FontAwesome5
          iconStyle='solid'
          name={icon}
          size={24}
          color={icon === "backspace" ? colors.text : colors.primary}
        />
      );
    } else if (label) {
      return <Label style={styles.buttonText}>{label}</Label>;
    }
  };

  return (
    <SheetModal sheetRef={sheetRef} onDismiss={onDismiss}>
      <BottomSheetView style={{ flex: 1 }}>
        <SheetHeader title={title ?? t("numericKeyboard.setAmount")} subtitle={subtitle} />
        <View style={styles.container}>
          <View>
            <Label numberOfLines={2} style={styles.input}>
              {formatNumber(input, delimiter, decimal)}
            </Label>
            {/* Always rendered so the sheet keeps its height when the message appears */}
            <Label style={styles.saveError}>{saveError}</Label>
          </View>
          <View style={styles.numbers}>
            {buttons.map((buttonRow, index) => (
              <View key={`${index}`} style={styles.row}>
                {buttonRow.map((button) => (
                  <Button
                    key={`${button.label}-${button.icon}`}
                    showOperators={showOperators}
                    onPress={button.onPress}
                  >
                    {renderButton(button.icon, button.label)}
                  </Button>
                ))}
              </View>
            ))}
          </View>
          <CustomButton onPress={onSave} title={t("numericKeyboard.confirm")} />
        </View>
      </BottomSheetView>
    </SheetModal>
  );
};

const themeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingBottom: 24,
      flex: 1,
      gap: 16,
    },
    input: {
      fontSize: 28,
      textAlign: "right",
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
    },
    saveError: {
      color: baseColors.error,
      fontSize: 13,
      lineHeight: 18,
      minHeight: 18,
      marginTop: 4,
      textAlign: "right",
    },
    numbers: {
      backgroundColor: theme.colors.cardInner,
      borderRadius: 20,
      paddingVertical: 8,
      gap: 16,
    },
    row: {
      flexDirection: "row",
    },
    buttonContainer: {
      width: "25%",
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      fontSize: 28,
      color: theme.colors.text,
    },
    operator: {
      fontSize: 32,
      color: theme.colors.primary,
      fontWeight: "bold",
    },
  });

export default NumericKeyboard;
