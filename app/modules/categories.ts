import { CategoriesWithType, Category } from "db";

export enum CategoryNumber {
  "balanceCorrection" = 12,
}

export const typeIds = {
  transfer_send: 6,
  transfer_received: 7,
};

// For initial form values: a form resets when they change, so adding a subcategory must not change them
export const withoutTypes = (category: CategoriesWithType): Category => {
  const { types: _types, ...rest } = category;
  return rest;
};
