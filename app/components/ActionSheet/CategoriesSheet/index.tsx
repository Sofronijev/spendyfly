import React, { FC, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import CategoryItem from "./CategoryItem";
import SheetModal from "../components/SheetModal";
import SheetHeader from "../components/SheetHeader";
import { useGetCategories } from "app/queries/categories";
import { CategoriesWithType } from "db";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import CheckMark from "components/CheckMark";
import { useColors } from "app/theme/useThemedStyles";
import { useAppNavigation } from "navigation/routes";
import { useTranslation } from "react-i18next";

type Data =
  | {
      multiple?: false;
      onSelect: (categoryId: number) => void;
      initialSelected?: number;
      forForm?: boolean;
      excludeIncome?: boolean;
    }
  | {
      multiple: true;
      onSelect: (data: Record<CategoriesWithType["id"], boolean>) => void;
      initialSelected?: Record<CategoriesWithType["id"], boolean>;
      forForm?: boolean;
      excludeIncome?: boolean;
    };

const keyExtractor = <T extends { id: number }>(item: T) => item.id.toString();

export const CATEGORIES_NUMBER_OF_ROWS = 4;

const TransactionBottomSheet: FC<Data> = ({
  onSelect,
  multiple,
  initialSelected,
  forForm,
  excludeIncome,
}) => {
  const { t } = useTranslation();
  const sheetRef = useRef<BottomSheetModalMethods | null>(null);
  const { data: categories } = useGetCategories();

  const colors = useColors();
  const navigation = useAppNavigation();

  const addNewButton: CategoriesWithType = {
    id: 0,
    name: t("category.newCategory"),
    type: "system",
    iconFamily: "Ionicons",
    iconName: "add-outline",
    iconColor: colors.border,
    transactionType: "expense",
    sortOrder: 0,
    types: [],
  };

  const filtered = excludeIncome
    ? categories.filter((category) => category.transactionType !== "income")
    : categories;
  const listData = forForm
    ? [...filtered.filter((category) => category.type !== "system"), addNewButton]
    : filtered;

  const setInitialSelected = () => {
    if (!multiple) return {};
    return initialSelected ?? {};
  };

  const [selected, setSelected] =
    useState<Record<CategoriesWithType["id"], boolean>>(setInitialSelected());

  const onCategoryPress = (item: CategoriesWithType) => {
    if (!multiple) {
      onSelect(item.id);
      sheetRef.current?.close();
    } else {
      setSelected((prev) => {
        if (prev[item.id]) {
          const { [item.id]: _deleted, ...rest } = prev;
          return rest;
        }

        return {
          ...prev,
          [item.id]: true,
        };
      });
    }
  };

  const onChooseMultiple = () => {
    if (multiple) {
      sheetRef.current?.close();
      onSelect(selected);
    }
  };

  const openCreateCategory = () => {
    sheetRef.current?.close();
    navigation.navigate("CategoryForm");
  };

  const renderItem = ({ item }: { item: CategoriesWithType }) => {
    const isSelected = multiple ? selected[item.id] : initialSelected === item.id;
    const isNewCategoryButton = forForm && item.id === 0;

    if (isNewCategoryButton) {
      return (
        <View style={styles.item}>
          <CategoryItem item={item} onPress={openCreateCategory} />
        </View>
      );
    }

    return (
      <View style={styles.item}>
        <CategoryItem item={item} onPress={onCategoryPress} />
        {isSelected && <CheckMark position={{ top: 35, right: 10 }} />}
      </View>
    );
  };

  // BUG - IOS BUG - On first render, clicking on category will close sheet and not show the types (looks like it disappears), after that it will work normally
  // BUG - when there is textInput with autofocus prop the bottom sheet will open - FIXED with setting "softwareKeyboardLayoutMode": "pan" in app.json
  return (
    <SheetModal sheetRef={sheetRef}>
      <BottomSheetFlatList
        numColumns={CATEGORIES_NUMBER_OF_ROWS}
        data={listData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        contentContainerStyle={styles.container}
        ListHeaderComponent={() => (
          <SheetHeader
            title={multiple ? t("sheet.pickCategories") : t("sheet.pickCategory")}
            nextText={multiple ? t("sheet.choose") : undefined}
            onNext={onChooseMultiple}
          />
        )}
        stickyHeaderIndices={[0]}
      />
    </SheetModal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 8,
    paddingBottom: 16,
    gap: 4,
  },
  item: {
    flexBasis: `${100 / CATEGORIES_NUMBER_OF_ROWS}%`,
    alignItems: "center",
  },
});

export default TransactionBottomSheet;
