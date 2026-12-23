export const errorStrings = {
  unknown: "Unknown error occurred",
  general: "An error occurred while getting data",
  tryAgain: "Please try again",
  saveFailed: "Your change could not be saved",
  problem: "There was a problem with fulfilling request",
};

export const userAuthErrorStrings = {
  storeData: "Error with storing user data",
  removeData: "Error with removing user data",
  readData: "Error with reading user data",
};

export const alertButtonStrings = {
  cancel: "Cancel",
  delete: "Delete",
  confirm: "Confirm",
};

export const dateAndTimeStrings = {
  today: "Today",
  yesterday: "Yesterday",
};

export const transactionStrings = {
  available: "Available:",
  income: "Income:",
  expenses: "Spending:",
  deleteTransaction: "Are you sure you want to delete this transaction?",
  deletePayingTransaction:
    "This transaction paid an upcoming payment, which will show as unpaid again.",
  editTransaction: "Edit transaction",
  addTransaction: "Add transaction",
  transactionSearch: "All transactions",
  noTransactions: {
    title: "No transactions found",
    subtitle: "Try adjusting or clearing your filters",
  },
  noTransactionSearch: {
    title: "No transactions added",
    subtitle: "Start tracking your spending and incomes to gain better control of your finances",
  },
};

export const transferStrings = {
  createTransfer: "Create transfer",
  editTransfer: "Edit transfer",
};

export const logoutAlertStrings = {
  title: "Are you sure you want to log out?",
};

export const deleteUserDataStrings = {
  title: "Are you sure you want to delete your account?",
  subtitle: "All your data will permanently be deleted. This action cannot be undone.",
};

export const numericKeyboardStrings = {
  setAmount: "Set amount",
  confirm: "Confirm",
  amount: "Amount",
  invalid: "Please enter a valid amount",
  divideByZero: "Dividing by zero? Even your wallet can't do that.",
  tooLarge: "Amount is too large",
};

export const validationStrings = {
  amountTooLarge: "Amount is too large",
};

export const changeBalanceStrings = {
  title: "Enter the correct balance",
  subtitle:
    "A correction transaction will be created to update your balance. To change it without a transaction, edit the starting balance.",
};

export const startingBalanceStrings = {
  title: "Enter your starting balance",
  subtitle: "This will also update your current balance.",
};

export const dialogStrings = {
  apply: "Apply",
  reset: "Reset",
};

export const categoryStrings = {
  categoryPlaceholder: "Category name",
  newCategory: "New category",
};

const pluralS = (count: number) => (count === 1 ? "" : "s");

export const deletionStrings = {
  deleteTitle: (name: string) => `Delete "${name}"?`,
  removeTitle: (name: string) => `Remove "${name}"?`,
  cannotBeUndone: "This action cannot be undone.",
  transactions: (count: number) => `${count} transaction${pluralS(count)}`,
  upcomingPayments: (count: number) => `${count} upcoming payment${pluralS(count)}`,
  paidUpcomingPayments: (count: number) => `${count} paid upcoming payment${pluralS(count)}`,
  both: (transactions: string, upcomingPayments: string) =>
    `${transactions} and ${upcomingPayments}`,
  willBeDeleted: (records: string) => `${records} will be permanently deleted.`,
  balancesWillChange: "Wallet balances will change.",
  willShowUnpaid: (payments: string) => `${payments} will show as unpaid again.`,
  transfersStay: "Transfers with your other wallets stay in those wallets.",
  subcategoryRecords: (records: string, isSingle: boolean) => {
    const them = isSingle ? "it" : "them";
    return `${records} ${isSingle ? "uses" : "use"} this subcategory. Keep ${them} without a subcategory, or delete ${them}?`;
  },
  deletingMarksUnpaid: (payments: string, isSingle: boolean) =>
    `Deleting ${isSingle ? "it" : "them"} marks ${payments} as unpaid again.`,
  keepAll: "Keep all",
  deleteAll: "Delete all",
  keepTransactions: (count: number) => `Keep transaction${pluralS(count)}`,
  deleteTransactions: (count: number) => `Delete transaction${pluralS(count)}`,
  keepPayments: (count: number) => `Keep payment${pluralS(count)}`,
  deletePayments: (count: number) => `Delete payment${pluralS(count)}`,
};

export const walletStrings = {
  newWallet: "New wallet",
};

export const upcomingPaymentStrings = {
  manage: "Manage",
  newPayment: "New payment",
  tabWithMissedPayments: "Upcoming, missed payments",
  missedCount: (count: number) => `${count} missed`,
  dueCount: (count: number) => `${count} due`,
  needsReviewCount: (count: number) => `${count} ${count === 1 ? "needs" : "need"} review`,
  needsReview: "Needs review",
  variableCount: (count: number) => `${count} unknown`,
  thisMonth: "This month",
  nextMonth: "Next month",
  later: "Later",
  showPayments: "Show payments",
  hidePayments: "Hide payments",
  allCaughtUp: "You're all caught up!",
  morePill: (count: number) => `+${count}`,
  moreThisMonth: (count: number) => `${count} more this month`,
  moreNextMonth: (count: number) => `${count} more next month`,
  upcomingInstances: "Upcoming",
  showMore: (count: number) => `Show ${count} more`,
  scheduleChangeTitle: "Change the schedule?",
  nextPayment: (date: string) => `Next payment: ${date}.`,
  noMorePayments: "No more payments on the new schedule.",
  missedStay: (count: number) =>
    `${count} missed payment${pluralS(count)} ${count === 1 ? "stays" : "stay"} as ${count === 1 ? "it is" : "they are"}.`,
  save: "Save",
  skip: "Skip",
  skipTitle: "Skip this payment",
  alreadyPaid: "Already paid (outside app)",
  notNeeded: "Not needed this time",
  paidElsewhere: "Paid elsewhere",
  skipped: "Skipped",
  varies: "Unknown",
  amountHelper: "Leave empty if the amount changes. It's estimated from your past payments.",
  namePlaceholder: "Name (e.g. Rent, Netflix)",
  currencyPlaceholder: "Currency",
  currencyLocked:
    "Currency is locked because this payment has recorded history. Changing it would mix currencies across paid transactions.",
  selectCategory: "Select category",
  notePlaceholder: "Note (optional)",
  startDate: "Start date",
  startDateLocked:
    "Start date is locked because this payment has recorded history. It anchors the recurrence — changing it would invalidate past due dates.",
  estimatedSuffix: " (estimated)",
  estimateBasis: (count: number) =>
    count === 1 ? "Estimated from last bill" : `Average of last ${count} bills`,
  starts: (date: string) => `Starts ${date}`,
  until: (date: string) => `until ${date}`,
  noPendingPayment: "No pending payment.",
  allPaidOff: "All paid off!",
  allPaidOffSubtitle:
    "Every payment on this schedule is done. You can archive it anytime with the archive icon above.",
  scheduleEnded: "Schedule ended",
  scheduleEndedSubtitle:
    "No payments are left on this schedule. You can archive it anytime with the archive icon above.",
  showAll: (count: number) => `Show all (${count})`,
  totalPaid: (amount: string) => `Total paid: ${amount}`,
  paidElsewhereIncluded: (amount: string) => `incl. ${amount} elsewhere`,
  paidElsewhereNoAmount: (count: number) => `${count} elsewhere, no amount`,
  historyEmptySubtitle: "Paid, missed, and skipped payments will appear here.",
};

export const linkPaymentStrings = {
  linkAvailable: (count: number) => `Link upcoming payment · ${count} available`,
  pickExpenseCategory: "Pick an expense category to link a payment",
  noneToLink: "No upcoming payments to link",
  due: (date: string) => `Due ${date}`,
  unlink: "Unlink",
  categoryLocked: "Category locked while linked. Unlink to change category.",
  currencyMismatch: (walletCurrency: string, paymentCurrency: string) =>
    `Wallet is ${walletCurrency}, payment is ${paymentCurrency}. Enter the amount in your wallet currency — linking will mark the payment as paid.`,
};

export const floatingButtonStrings = {
  add: "Add",
};

export const settingsStrings = {
  leftHandedMode: "Left-handed mode",
};

export const backupStrings = {
  dataNotReplaced: "Your existing data was not replaced.",
  newerVersion: "That backup was made with a newer version of SpendyFly. Please update the app, then try again.",
  incompatibleVersion: "That backup does not work with this version of SpendyFly.",
};
