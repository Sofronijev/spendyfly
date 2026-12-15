import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./index";
import {
  AddTransfer,
  addTransferTransactions,
  DeleteTransfer,
  deleteTransferTransactions,
  EditTransfer,
  editTransferTransactions,
  getTransferId,
} from "app/services/transferQueries";

export const useAddTransferMutation = () => {
  const clientQuery = useQueryClient();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (transfer: AddTransfer) => addTransferTransactions(transfer),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
    },
  });

  return {
    addTransfer: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useEditTransferMutation = () => {
  const clientQuery = useQueryClient();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (transfer: EditTransfer) => editTransferTransactions(transfer),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
    },
  });

  return {
    editTransfer: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useDeleteTransferMutation = () => {
  const clientQuery = useQueryClient();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: DeleteTransfer) => deleteTransferTransactions(data),
    onSuccess: () => {
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
    },
  });

  return {
    deleteTransfer: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useGetTransferByIdQuery = (transferId: number | null | undefined) => {
  const { data, isLoading, isFetching, isError } = useQuery({
    enabled: !!transferId,
    queryKey: [queryKeys.transferId, transferId],
    queryFn: transferId ? () => getTransferId(transferId) : skipToken,
  });

  return {
    data,
    isLoading: isLoading || isFetching,
    isError,
  };
};
