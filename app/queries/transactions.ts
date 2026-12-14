import {
  skipToken,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addTransaction,
  deleteTransaction,
  editTransaction,
  getInfiniteTransactions,
  getMonthlyAmountsByCategory,
  getMonthlyBalance,
  getTransactionById,
  getTransactions,
} from "app/services/transactionQueries";
import { queryKeys } from "./index";
import { invalidateUpcomingPayments } from "./upcomingPayments";
import { NewTransaction, TransactionType } from "db";

export const useGetMonthlyBalanceQuery = (
  walletId: number | null | undefined,
  monthYear: string
) => {
  const { data, isError, isLoading, isFetching } = useQuery({
    enabled: !!walletId && !!monthYear,
    queryKey: [queryKeys.monthlyBalance, walletId, monthYear],
    queryFn: walletId ? () => getMonthlyBalance(walletId!, monthYear) : skipToken,
  });
  const monthlyBalance = data?.[0] ? data[0] : { balance: 0, expense: 0, income: 0 };

  return {
    data: monthlyBalance,
    isLoading: isLoading || isFetching,
    isError,
  };
};

export const useGetMonthlyGraphDataQuery = (
  walletId: number | null | undefined,
  monthYear: string
) => {
  const { data, isError, isLoading, isFetching } = useQuery({
    enabled: !!walletId && !!monthYear,
    queryKey: [queryKeys.monthlyGraph, walletId, monthYear],
    queryFn: walletId ? () => getMonthlyAmountsByCategory(walletId, monthYear) : skipToken,
  });
  const graphData = data ?? [];

  return {
    data: graphData,
    isLoading: isLoading || isFetching,
    isError,
  };
};

export const useGetTransactionsQuery = (
  walletId: number | null | undefined,
  limit?: number,
  offset?: number
) => {
  const { data, isError, isLoading, isFetching } = useQuery({
    enabled: !!walletId,
    // staleTime: 1000 * 60 * 5,
    queryKey: [queryKeys.transactions, walletId, limit, offset],
    queryFn: walletId ? () => getTransactions(walletId, limit, offset) : skipToken,
  });
  const transactions = data?.[0] ? data[0] : [];
  const count = data?.[1] ? data[1][0].count : 0;
  return {
    data: {
      transactions,
      count,
    },
    isError,
    isLoading,
    isFetching,
  };
};

type InfiniteTransactionsReturn = Awaited<ReturnType<typeof getInfiniteTransactions>>;
type InfiniteTransactionsReq = {
  walletId: number | null | undefined;
  pageSize?: number;
  categoryIds?: number[];
  typeIds?: number[];
  isFocused?: boolean;
};

export const useGetTransactionsInfiniteQuery = (reqData: InfiniteTransactionsReq) => {
  const { walletId, pageSize = 30, categoryIds, typeIds } = reqData;

  const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, isError, isLoading } =
    useInfiniteQuery({
      enabled: !!walletId,
      queryKey: [queryKeys.transactions, walletId, pageSize, categoryIds, typeIds],
      queryFn: walletId
        ? ({ pageParam }) =>
            getInfiniteTransactions(walletId, pageParam, pageSize, categoryIds, typeIds)
        : skipToken,
      getNextPageParam: (prevData: InfiniteTransactionsReturn) => {
        return prevData?.nextPage;
      },
      initialPageParam: 1,
    });

  const transactions = data?.pages?.flatMap((page) => page.data) ?? [];

  return {
    data: transactions,
    isError,
    isLoading,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export const useGetTransactionByIdQuery = (transactionId: number | null | undefined) => {
  const { data, isLoading, isFetching, isError } = useQuery({
    enabled: !!transactionId,
    queryKey: [queryKeys.transactionId, transactionId],
    queryFn: transactionId ? () => getTransactionById(transactionId) : skipToken,
  });

  return {
    data,
    isLoading: isLoading || isFetching,
    isError,
  };
};

const invalidateAfterTransactionWrite = (
  clientQuery: ReturnType<typeof useQueryClient>,
  touchedUpcoming: boolean,
) => {
  clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyGraph] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
  if (touchedUpcoming) invalidateUpcomingPayments(clientQuery);
};

export const useAddTransactionMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({
      transaction,
      linkedUpcomingInstanceId,
    }: {
      transaction: NewTransaction;
      linkedUpcomingInstanceId?: number | null;
    }) => addTransaction(transaction, { linkedUpcomingInstanceId }),
    onSuccess: (result) => invalidateAfterTransactionWrite(clientQuery, result.touchedUpcoming),
  });

  return {
    addTransaction: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useEditTransactionMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({
      id,
      transaction,
      linkedUpcomingInstanceId,
    }: {
      id: number;
      transaction: Partial<TransactionType>;
      linkedUpcomingInstanceId?: number | null;
    }) => editTransaction(id, transaction, { linkedUpcomingInstanceId }),
    onSuccess: (result) => invalidateAfterTransactionWrite(clientQuery, result.touchedUpcoming),
  });
  return {
    editTransaction: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useDeleteTransactionMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => deleteTransaction(id),
    onSuccess: (result) => invalidateAfterTransactionWrite(clientQuery, result.touchedUpcoming),
  });

  return {
    deleteTransaction: mutate,
    isLoading: isPending,
    isError,
  };
};
