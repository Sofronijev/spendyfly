import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSelectedWalletInfo, setSelectedWallet } from "app/services/userQueries";
import {
  changeCurrentBalance,
  createNewWallet,
  deleteWallet,
  getAllWalletsWithBalance,
  getWalletBalanceHistory,
  setColorCurrency,
  setWalletCurrency,
  setWalletName,
  setWalletStartingBalance,
} from "app/services/walletQueries";
import { queryKeys } from "./index";
import { invalidateUpcomingPayments } from "./upcomingPayments";

export const useGetSelectedWalletQuery = () => {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: [queryKeys.selectedWallet],
    queryFn: getSelectedWalletInfo,
  });

  return {
    data: data?.selectedWallet ?? null,
    isLoading: isLoading || isFetching,
    isError,
  };
};

export const useGetWalletsWithBalance = () => {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: [queryKeys.wallets],
    queryFn: getAllWalletsWithBalance,
  });

  return { data: data ?? [], isLoading: isLoading || isFetching, isError };
};
export type WalletType = ReturnType<typeof useGetWalletsWithBalance>["data"][number];

export const useSetSelectedWalletMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => setSelectedWallet(id),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
    },
  });

  return {
    setSelectedWallet: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useSetStartingBalanceMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id, amount }: { id: number; amount: number }) =>
      setWalletStartingBalance(id, amount),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
    },
  });

  return {
    setStartingBalance: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useChangeCurrentBalanceMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({
      id,
      currentAmount,
      newAmount,
    }: {
      id: number;
      currentAmount: number;
      newAmount: number;
    }) => changeCurrentBalance(id, currentAmount, newAmount),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
    },
  });

  return {
    changeCurrentBalance: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useSetCurrencyMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({
      id,
      currencyCode,
      currencySymbol,
    }: {
      id: number;
      currencyCode: string;
      currencySymbol: string;
    }) => setWalletCurrency(id, currencyCode, currencySymbol),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
      // Estimates and paid amounts in Upcoming depend on wallet currencies
      invalidateUpcomingPayments(clientQuery);
    },
  });

  return {
    setCurrency: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useSetColorMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id, color }: { id: number; color: string }) => setColorCurrency(id, color),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
    },
  });

  return {
    setColor: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useCreateWalletMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ walletName }: { walletName: string }) => createNewWallet(walletName),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
    },
  });

  return {
    createWallet: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useSetWalletNameMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id, walletName }: { id: number; walletName: string }) =>
      setWalletName(id, walletName),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
    },
  });

  return {
    changeWalletName: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useDeleteWalletMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id }: { id: number }) => deleteWallet(id),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.selectedWallet] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactionId] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
      invalidateUpcomingPayments(clientQuery);
    },
  });

  return {
    deleteWallet: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useGetWalletTotalsForChart = (walletId: number | undefined, days: number = 30) => {
  const { data, isLoading, isFetching, isError } = useQuery({
    enabled: !!walletId,
    queryKey: [queryKeys.totalBalanceHistory, walletId, days],
    queryFn: !!walletId ? () => getWalletBalanceHistory(walletId, days) : skipToken,
  });

  return {
    data: data ?? [],
    isLoading: isLoading || isFetching,
    isError,
  };
};
