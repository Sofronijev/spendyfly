import { StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native";
import React, { FC } from "react";
import Label from "components/Label";
import { formatDecimalDigits } from "modules/numbers";
import colors from "constants/colors";
import { useGetNumberSeparatorQuery } from "app/queries/user";
import FontAwesome5 from "@react-native-vector-icons/fontawesome5/static";
import ShadowBoxView from "components/ShadowBoxView";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import { useTranslation } from "react-i18next";

type Props = {
  amount: number;
  onPress: () => void;
  walletCurrency?: string | null;
  style?: StyleProp<ViewStyle>;
  placeholder?: string;
  disabled?: boolean;
};

const AmountInput: FC<Props> = ({
  amount,
  onPress,
  walletCurrency,
  style,
  placeholder,
  disabled,
}) => {
  const { t } = useTranslation();
  const { decimal, delimiter } = useGetNumberSeparatorQuery();
  const styles = useThemedStyles(themedStyles);
  return (
    <ShadowBoxView style={[styles.container, style, disabled && styles.disabledContainer]}>
      <TouchableOpacity style={styles.flexRow} onPress={onPress} disabled={disabled}>
        <View style={styles.icon}>
          <FontAwesome5 iconStyle="solid" name='coins' size={30} color={colors.greenMint} />
        </View>
        <Label style={[styles.label, !amount && styles.placeHolder, disabled && styles.disabled]}>
          {amount
            ? `${formatDecimalDigits(amount, delimiter, decimal)} `
            : placeholder ?? t("transaction.enterAmount")}
        </Label>
        <Label style={styles.currency}>{walletCurrency ?? ""}</Label>
      </TouchableOpacity>
    </ShadowBoxView>
  );
};

export default AmountInput;

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { paddingVertical: 8 },
    disabledContainer: { backgroundColor: theme.colors.disabled },
    icon: {
      width: 40,
    },
    label: { fontSize: 18, fontWeight: "500" },
    placeHolder: { color: theme.colors.placeholder },
    flexRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 8,
    },
    disabled: {
      color: theme.colors.muted,
    },
    currency: {
      color: theme.colors.muted,
    },
  });
