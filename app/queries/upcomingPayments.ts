import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EditUpcomingPayment, NewUpcomingPayment } from "db";
import {
  addUpcomingPayment,
  cancelUpcomingPaymentInstance,
  clearStaleFlag,
  getAllUpcomingPayments,
  getLaterInstances,
  getLinkablePendingInstances,
  getNextMonthInstances,
  getThisMonthInstances,
  getUpcomingPaymentById,
  getUpcomingPaymentInstancesWithContributions,
  getUpcomingPaymentInstanceWithContext,
  hardDeleteUpcomingPayment,
  markInstancePaidOther,
  restoreUpcomingPayment,
  restoreUpcomingPaymentInstance,
  softDeleteUpcomingPayment,
  updateUpcomingPayment,
} from "app/services/upcomingPaymentQueries";
import { queryKeys } from "./index";

export const useGetUpcomingPayments = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [queryKeys.upcomingPayments],
    queryFn: getAllUpcomingPayments,
  });

  return { data: data ?? [], isLoading, isError };
};
export type UpcomingPaymentRow = ReturnType<typeof useGetUpcomingPayments>["data"][number];

export const useGetUpcomingPaymentById = (id: number | undefined) => {
  const enabled = typeof id === "number";
  const { data, isLoading, isError } = useQuery({
    enabled,
    queryKey: [queryKeys.upcomingPaymentById, id],
    queryFn: enabled ? () => getUpcomingPaymentById(id) : skipToken,
  });

  return { data: data ?? null, isLoading, isError };
};
export type UpcomingPaymentDetailRow = NonNullable<
  ReturnType<typeof useGetUpcomingPaymentById>["data"]
>;

export const useGetUpcomingPaymentInstances = (id: number | undefined) => {
  const enabled = typeof id === "number";
  const { data, isLoading, isError } = useQuery({
    enabled,
    queryKey: [queryKeys.upcomingPaymentInstances, id],
    queryFn: enabled ? () => getUpcomingPaymentInstancesWithContributions(id) : skipToken,
  });

  return { data: data ?? [], isLoading, isError };
};
export type UpcomingPaymentInstanceRow = ReturnType<
  typeof useGetUpcomingPaymentInstances
>["data"][number];

export const useGetThisMonthInstances = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [queryKeys.upcomingMonthInstances],
    queryFn: getThisMonthInstances,
  });

  return { data: data ?? [], isLoading, isError };
};
// Next month and later share the this-month key prefix, so its invalidations refresh them too
export const useGetNextMonthInstances = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [queryKeys.upcomingMonthInstances, "next"],
    queryFn: getNextMonthInstances,
  });

  return { data: data ?? [], isLoading, isError };
};

export const useGetLaterInstances = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [queryKeys.upcomingMonthInstances, "later"],
    queryFn: getLaterInstances,
  });

  return { data: data ?? [], isLoading, isError };
};

export type UpcomingMonthRow = ReturnType<typeof useGetThisMonthInstances>["data"][number];
export type UpcomingLaterRow = ReturnType<typeof useGetLaterInstances>["data"][number];

export const invalidateUpcomingPayments = (
  clientQuery: ReturnType<typeof useQueryClient>,
  id?: number,
) => {
  clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPayments] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingMonthInstances] });
  clientQuery.invalidateQueries({ queryKey: [queryKeys.linkablePendingInstances] });
  if (typeof id === "number") {
    clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPaymentById, id] });
    clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPaymentInstances, id] });
  } else {
    clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPaymentById] });
    clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPaymentInstances] });
  }
};

export const useAddUpcomingPaymentMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (payment: NewUpcomingPayment) => addUpcomingPayment(payment),
    onSuccess: () => invalidateUpcomingPayments(clientQuery),
  });

  return {
    addUpcomingPayment: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useUpdateUpcomingPaymentMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id, values }: { id: number; values: EditUpcomingPayment }) =>
      updateUpcomingPayment(id, values),
    onSuccess: (_data, variables) => {
      invalidateUpcomingPayments(clientQuery, variables.id);
      // Transaction rows and the pay screen show the payment's name
      clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
      clientQuery.invalidateQueries({ queryKey: [queryKeys.upcomingPaymentInstanceContext] });
    },
  });

  return {
    updateUpcomingPayment: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useGetUpcomingPaymentInstanceContext = (instanceId: number | undefined) => {
  const enabled = typeof instanceId === "number";
  const { data, isLoading, isError } = useQuery({
    enabled,
    queryKey: [queryKeys.upcomingPaymentInstanceContext, instanceId],
    queryFn: enabled ? () => getUpcomingPaymentInstanceWithContext(instanceId as number) : skipToken,
  });

  return { data: data ?? null, isLoading, isError };
};
export type UpcomingPaymentInstanceContext = NonNullable<
  ReturnType<typeof useGetUpcomingPaymentInstanceContext>["data"]
>;

export const useGetLinkablePendingInstances = (
  categoryId: number | null | undefined,
  includeInstanceId?: number | null,
) => {
  const enabled = typeof categoryId === "number";
  const includeKey = includeInstanceId ?? null;
  const { data, isLoading, isError } = useQuery({
    enabled,
    queryKey: [queryKeys.linkablePendingInstances, categoryId, includeKey],
    queryFn: enabled
      ? () => getLinkablePendingInstances(categoryId, includeKey)
      : skipToken,
  });

  return { data: data ?? [], isLoading, isError };
};
export type LinkableInstanceRow = ReturnType<typeof useGetLinkablePendingInstances>["data"][number];

export const useCancelUpcomingPaymentInstanceMutation = (upcomingPaymentId: number) => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (instanceId: number) => cancelUpcomingPaymentInstance(instanceId),
    onSuccess: () => invalidateUpcomingPayments(clientQuery, upcomingPaymentId),
  });

  return {
    cancelInstance: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useMarkInstancePaidOtherMutation = (upcomingPaymentId: number) => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (instanceId: number) => markInstancePaidOther(instanceId),
    onSuccess: () => invalidateUpcomingPayments(clientQuery, upcomingPaymentId),
  });

  return {
    markPaidOther: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useRestoreUpcomingPaymentInstanceMutation = (upcomingPaymentId: number) => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (instanceId: number) => restoreUpcomingPaymentInstance(instanceId),
    onSuccess: () => invalidateUpcomingPayments(clientQuery, upcomingPaymentId),
  });

  return {
    restoreInstance: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useClearStaleFlagMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => clearStaleFlag(id),
    onSuccess: (_data, id) => invalidateUpcomingPayments(clientQuery, id),
  });

  return {
    clearStaleFlag: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useDeleteUpcomingPaymentMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => softDeleteUpcomingPayment(id),
    onSuccess: (_data, id) => invalidateUpcomingPayments(clientQuery, id),
  });

  return {
    deleteUpcomingPayment: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useHardDeleteUpcomingPaymentMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: ({ id, cascadeTransactions }: { id: number; cascadeTransactions: boolean }) =>
      hardDeleteUpcomingPayment(id, cascadeTransactions),
    onSuccess: (_data, variables) => {
      invalidateUpcomingPayments(clientQuery, variables.id);
      if (variables.cascadeTransactions) {
        clientQuery.invalidateQueries({ queryKey: [queryKeys.transactions] });
        clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyBalance] });
        clientQuery.invalidateQueries({ queryKey: [queryKeys.wallets] });
        clientQuery.invalidateQueries({ queryKey: [queryKeys.monthlyGraph] });
        clientQuery.invalidateQueries({ queryKey: [queryKeys.totalBalanceHistory] });
      }
    },
  });

  return {
    hardDeleteUpcomingPayment: mutate,
    isLoading: isPending,
    isError,
  };
};

export const useRestoreUpcomingPaymentMutation = () => {
  const clientQuery = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (id: number) => restoreUpcomingPayment(id),
    onSuccess: (_data, id) => invalidateUpcomingPayments(clientQuery, id),
  });

  return {
    restoreUpcomingPayment: mutate,
    isLoading: isPending,
    isError,
  };
};
