import type {
  CategoriesWithType,
  TransactionWithDetails,
  TransferWithTransactions,
  Type,
  Wallet,
} from "db";
import type {
  LinkableInstanceRow,
  UpcomingMonthRow,
  UpcomingPaymentDetailRow,
  UpcomingPaymentInstanceContext,
  UpcomingPaymentInstanceRow,
} from "app/queries/upcomingPayments";

// Full rows with neutral defaults: tests override only what matters,
// and a schema change breaks type checking here instead of passing silently.

export const makeWallet = (extra: Partial<Wallet> = {}): Wallet => ({
  walletId: 1,
  userId: 1,
  startingBalance: 0,
  walletName: "Wallet",
  currencyCode: "",
  currencySymbol: "",
  color: "#3EB489",
  createdAt: "2026-01-01 00:00:00",
  currentBalance: 0,
  ...extra,
});

export const makeType = (extra: Partial<Type> = {}): Type => ({
  id: 1,
  name: "Type",
  type: "custom",
  categoryId: 1,
  sortOrder: 0,
  transactionType: null,
  ...extra,
});

export const makeCategory = (extra: Partial<CategoriesWithType> = {}): CategoriesWithType => ({
  id: 1,
  name: "Category",
  type: "custom",
  iconFamily: "FontAwesome",
  iconName: "question",
  iconColor: "#000000",
  transactionType: "expense",
  sortOrder: 0,
  types: [],
  ...extra,
});

export const makeTransaction = (
  extra: Partial<TransactionWithDetails> = {},
): TransactionWithDetails => ({
  id: 1,
  amount: -10,
  description: null,
  date: "2026-01-01T12:00:00+01:00",
  user_id: 1,
  type_id: null,
  categoryId: 1,
  wallet_id: 1,
  transfer_id: null,
  category: makeCategory(),
  type: null,
  upcomingPayment: null,
  ...extra,
});

export const makeTransfer = (
  extra: Partial<TransferWithTransactions> = {},
): TransferWithTransactions => ({
  id: 1,
  date: "2026-01-01T12:00:00+01:00",
  userId: 1,
  fromWalletId: 1,
  toWalletId: 2,
  fromTransactionId: 1,
  toTransactionId: 2,
  fromTransaction: null,
  toTransaction: null,
  ...extra,
});

export const makePayContext = (
  extra: Partial<UpcomingPaymentInstanceContext> = {},
): UpcomingPaymentInstanceContext => ({
  instanceId: 1,
  dueDate: "2026-01-01T12:00:00+01:00",
  expectedAmount: null,
  status: "pending",
  upcomingPaymentId: 1,
  paymentName: "Payment",
  paymentDescription: null,
  categoryId: 1,
  typeId: null,
  currencyCode: "",
  currencySymbol: "",
  ...extra,
});

export const makeUpcomingMonthRow = (
  extra: Partial<UpcomingMonthRow> = {},
): UpcomingMonthRow => ({
  id: 1,
  upcomingPaymentId: 1,
  dueDate: "2026-01-01T12:00:00+01:00",
  expectedAmount: null,
  estimatedAmount: null,
  status: "pending",
  name: "Payment",
  staleSince: null,
  recurrence: "monthly",
  endDate: null,
  currencyCode: "",
  currencySymbol: "",
  iconFamily: "FontAwesome",
  iconName: "question",
  iconColor: "#000000",
  ...extra,
});

export const makeUpcomingInstanceRow = (
  extra: Partial<UpcomingPaymentInstanceRow> = {},
): UpcomingPaymentInstanceRow => ({
  id: 1,
  upcomingPaymentId: 1,
  dueDate: "2026-01-01T12:00:00+01:00",
  expectedAmount: null,
  status: "pending",
  paidAt: null,
  canceledAt: null,
  transactionAmount: null,
  contributionCount: 0,
  paidCurrencyCode: null,
  paidCurrencySymbol: null,
  ...extra,
});

export const makeLinkableInstanceRow = (
  extra: Partial<LinkableInstanceRow> = {},
): LinkableInstanceRow => ({
  instanceId: 1,
  upcomingPaymentId: 1,
  paymentName: "Payment",
  dueDate: "2026-01-01T12:00:00+01:00",
  expectedAmount: null,
  estimatedAmount: null,
  iconFamily: "FontAwesome",
  iconName: "question",
  iconColor: "#000000",
  currencyCode: "",
  currencySymbol: "",
  ...extra,
});

export const makeUpcomingPaymentDetail = (
  extra: Partial<UpcomingPaymentDetailRow> = {},
): UpcomingPaymentDetailRow => ({
  id: 1,
  name: "Payment",
  description: null,
  amount: null,
  categoryId: 1,
  typeId: null,
  currencyCode: "",
  currencySymbol: "",
  userId: 1,
  firstDueDate: "2026-01-01T12:00:00+01:00",
  endDate: null,
  recurrence: "monthly",
  customIntervalValue: null,
  customIntervalUnit: null,
  isActive: true,
  staleSince: null,
  createdAt: "2026-01-01 00:00:00",
  iconFamily: "FontAwesome",
  iconName: "question",
  iconColor: "#000000",
  categoryName: "Category",
  paidCount: 0,
  missedCount: 0,
  canceledCount: 0,
  pendingCount: 0,
  historyCount: 0,
  lastDueDate: null,
  completed: false,
  estimatedAmount: null,
  estimateSampleCount: 0,
  ...extra,
});
