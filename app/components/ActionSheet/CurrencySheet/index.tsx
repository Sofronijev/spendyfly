import React, { FC, useRef } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import SheetModal from "../components/SheetModal";
import Label from "components/Label";
import { CurrencyType, currencies } from "app/currencies/currencies";
import SheetHeader from "../components/SheetHeader";
import { AppTheme, useThemedStyles, useColors } from "app/theme/useThemedStyles";
import { useTranslation } from "react-i18next";

type Props = {
  onSelect: (currency: CurrencyType | null) => void;
  selectedCurrencyCode?: CurrencyType["currencyCode"] | null;
  allowedCurrencyCodes?: string[];
};

const currencyArray = Object.values(currencies);

const keyExtractor = (item: CurrencyType) => item.currencyCode;

const CurrencySheet: FC<Props> = ({ onSelect, selectedCurrencyCode, allowedCurrencyCodes }) => {
  const { t } = useTranslation();
  const sheetRef = useRef<BottomSheetModalMethods | null>(null);
  const styles = useThemedStyles(themedStyles);
  const { primary } = useColors();

  const data = allowedCurrencyCodes
    ? currencyArray.filter((c) => allowedCurrencyCodes.includes(c.currencyCode))
    : currencyArray;

  const onRemoveCurrency = () => {
    onSelect(null);
    sheetRef.current?.close();
  };

  const renderItem = ({ item }: { item: CurrencyType }) => {
    const isSelected = selectedCurrencyCode === item.currencyCode;
    const onPress = () => {
      onSelect(item);
      sheetRef.current?.close();
    };

    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.itemContainer, isSelected && styles.selectedItem]}
        activeOpacity={0.7}
      >
        <View style={styles.itemContent}>
          <View style={styles.leftContent}>
            {item.symbolNative && (
              <View style={styles.symbolContainer}>
                <Label style={styles.symbol}>{item.symbolNative}</Label>
              </View>
            )}
            <View style={styles.textContent}>
              <Label style={styles.code}>{item.currencyCode}</Label>
              <Label style={styles.name}>{item.name}</Label>
            </View>
          </View>

          {isSelected && <Ionicons name='checkmark' size={24} color={primary} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SheetModal sheetRef={sheetRef}>
      <BottomSheetFlatList
        data={data}
        renderItem={renderItem}
        contentContainerStyle={styles.container}
        ListHeaderComponent={() => (
          <SheetHeader
            title={t("sheet.selectCurrency")}
            onBack={onRemoveCurrency}
            backText={t("sheet.removeCurrency")}
          />
        )}
        stickyHeaderIndices={[0]}
        keyExtractor={keyExtractor}
      />
    </SheetModal>
  );
};

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    itemContainer: {
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginVertical: 2,
      borderRadius: 8,
      backgroundColor: theme.colors.cardInner,
    },
    selectedItem: {
      backgroundColor: theme.colors.primary + "10", // Subtle highlight
      borderWidth: 1,
      borderColor: theme.colors.primary + "30",
    },
    itemContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    leftContent: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    symbolContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.primary + "20",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    symbol: {
      fontSize: 20,
      fontWeight: "600",
      color: theme.colors.primary,
    },
    textContent: {
      flex: 1,
    },
    code: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.colors.text,
      marginBottom: 2,
    },
    name: {
      fontSize: 14,
      color: theme.colors.muted,
    },
  });

export default CurrencySheet;
