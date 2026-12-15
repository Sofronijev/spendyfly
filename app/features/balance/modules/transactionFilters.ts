import { CategoriesWithType } from "db";

export type SelectedCategories = Record<CategoriesWithType["id"], boolean>;
export type SelectedTypes = Record<number, Record<number, boolean>>;

export type TransactionFilters = {
  categories: SelectedCategories;
  types: SelectedTypes;
};

export const withoutDeletedCategories = (
  filters: TransactionFilters,
  categoriesById: Record<number, CategoriesWithType | undefined>
): TransactionFilters => {
  const categories: SelectedCategories = {};
  for (const [id, selected] of Object.entries(filters.categories)) {
    if (categoriesById[Number(id)]) categories[Number(id)] = selected;
  }

  const types: SelectedTypes = {};
  for (const [categoryId, selectedTypes] of Object.entries(filters.types)) {
    const category = categoriesById[Number(categoryId)];
    if (!category) continue;

    const typeIds = new Set(category.types.map((type) => type.id));
    types[Number(categoryId)] = Object.fromEntries(
      Object.entries(selectedTypes).filter(([typeId]) => typeIds.has(Number(typeId)))
    );
  }

  return { categories, types };
};
