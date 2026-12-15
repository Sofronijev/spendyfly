import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./index";
import { invalidateUpcomingPayments } from "./upcomingPayments";
import {
  addCategory,
  deleteCategory,
  editCategory,
  getAllCategoriesWithTypes,
} from "app/services/categoryQueries";
import { CategoriesWithType, EditCategory, NewCategory } from "db";

export const useGetCategories = () => {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: [queryKeys.categories],
    queryFn: getAllCategoriesWithTypes,
  });
  const categories = data ?? [];

  const normalizedCategories = categories.reduce<{
    categoriesById: Record<number, CategoriesWithType>;
    categoriesAllId: number[];
  }>(
    (acc, item) => {
      acc.categoriesById[item.id] = item;
      acc.categoriesAllId.push(item.id);
      return acc;
    },
    {
      categoriesById: {},
      categoriesAllId: [],
    }
  );

  return {
    data: data ?? [],
    ...normalizedCategories,
    isLoading: isLoading || isFetching,
    isError,
  };
};

const invalidateCategoryRecords = async (clientQuery: ReturnType<typeof useQueryClient>) => {
  invalidateUpcomingPayments(clientQuery);
  clientQuery.invalidateQueries({ queryKey: [queryKeys.transactionId] });
  // Rows look up categoriesById, so every cached row, inactive too, must refetch before categories
  await Promise.all(
    [
      queryKeys.transactions,
      queryKeys.monthlyBalance,
      queryKeys.monthlyGraph,
      queryKeys.wallets,
      queryKeys.totalBalanceHistory,
    ].map((key) => clientQuery.invalidateQueries({ queryKey: [key], refetchType: "all" }))
  );
  await Promise.all([
    clientQuery.invalidateQueries({ queryKey: [queryKeys.categories] }),
    clientQuery.invalidateQueries({ queryKey: [queryKeys.types] }),
  ]);
};

export const useDeleteCategoryMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => invalidateCategoryRecords(clientQuery),
  });

  return {
    deleteCategory: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useAddCategoryMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: NewCategory) => addCategory(data),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.categories] });
    },
  });
  return {
    addCategory: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useEditCategoryMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: EditCategory) => editCategory(data),
    onSuccess: () => invalidateCategoryRecords(clientQuery),
  });
  return {
    editCategory: mutate,
    isLoading: isPending,
    isError,
  };
};
