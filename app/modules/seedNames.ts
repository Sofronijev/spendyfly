import { t } from "app/i18n";
import { en } from "app/i18n/locales/en";

const { seedCategories, seedTypes } = en;

const isSeedCategory = (id: string): id is keyof typeof seedCategories => id in seedCategories;
const isSeedType = (id: string): id is keyof typeof seedTypes => id in seedTypes;

// The database keeps the English name. A name that differs from it was changed by the user.
export const getCategoryName = (categoryId: number, storedName: string): string => {
  const id = `${categoryId}`;
  return isSeedCategory(id) && seedCategories[id] === storedName
    ? t(`seedCategories.${id}`)
    : storedName;
};

export const getTypeName = (typeId: number, storedName: string): string => {
  const id = `${typeId}`;
  return isSeedType(id) && seedTypes[id] === storedName ? t(`seedTypes.${id}`) : storedName;
};

// An untouched name stays as stored, even when the user's own name matches the translation
export const getStoredCategoryName = (
  categoryId: number,
  name: string,
  storedName: string,
): string => {
  if (name === getCategoryName(categoryId, storedName)) return storedName;
  const id = `${categoryId}`;
  return isSeedCategory(id) && t(`seedCategories.${id}`) === name ? seedCategories[id] : name;
};

export const getStoredTypeName = (typeId: number, name: string, storedName: string): string => {
  if (name === getTypeName(typeId, storedName)) return storedName;
  const id = `${typeId}`;
  return isSeedType(id) && t(`seedTypes.${id}`) === name ? seedTypes[id] : name;
};
