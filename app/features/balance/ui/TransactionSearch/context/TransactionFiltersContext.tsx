import { objectKeys } from "modules/utils";
import { createContext, PropsWithChildren, useContext, useState } from "react";
import { useGetCategories } from "app/queries/categories";
import {
  TransactionFilters as Filters,
  withoutDeletedCategories,
} from "app/features/balance/modules/transactionFilters";

const initialFilters: Filters = {
  categories: {},
  types: {},
};

type TransactionFiltersContextType = {
  filters: Filters;
  filtersCounter: number;
  applyFilters: (filters: Filters) => void;
  resetFilters: () => void;
};

const TransactionFiltersContext = createContext<TransactionFiltersContextType | undefined>(
  undefined
);

export const TransactionFiltersProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [savedFilters, setSavedFilters] = useState<Filters>(initialFilters);
  const { categoriesById } = useGetCategories();
  // Saved filters outlive the search screen, so a category can be deleted while selected
  const filters = withoutDeletedCategories(savedFilters, categoriesById);

  const hasCategories = objectKeys(filters.categories).length > 0;
  const hasTypes = Object.values(filters.types).some((typesById) =>
    Object.values(typesById).some(Boolean)
  );
  const filtersCounter = (hasCategories ? 1 : 0) + (hasTypes ? 1 : 0);

  const applyFilters = (filters: Filters) => {
    setSavedFilters(filters);
  };

  const resetFilters = () => {
    setSavedFilters(initialFilters);
  };

  const contextValue: TransactionFiltersContextType = {
    filters,
    filtersCounter,
    applyFilters,
    resetFilters,
  };

  return (
    <TransactionFiltersContext.Provider value={contextValue}>
      {children}
    </TransactionFiltersContext.Provider>
  );
};

export const useTransactionFilters = () => {
  const context = useContext(TransactionFiltersContext);
  if (!context)
    throw new Error("useTransactionFilters must be used within TransactionFiltersProvider");
  return context;
};
