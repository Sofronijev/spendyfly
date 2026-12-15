export const errorStrings = {
  unknown: "Unknown error occurred",
  general: "An error occurred while getting data",
  tryAgain: "Please try again",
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
  keep: "Keep",
};

export const dateAndTimeStrings = {
  today: "Today",
  yesterday: "Yesterday",
};

export const transactionStrings = {
  available: "Available:",
  income: "Income:",
  expenses: "Spending:",
  noTransaction: "Transaction does not exist",
  deleteTransaction: "Are you sure you want to delete this transaction?",
  deletePayingTransaction:
    "This transaction paid an upcoming payment, which will show as unpaid again.",
  errorAdding: "An error occurred while adding transaction",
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

export const walletStrings = {
  newWallet: "New wallet",
};

export const upcomingPaymentStrings = {
  manage: "Manage",
  newPayment: "New payment",
  tabWithMissedPayments: "Upcoming, missed payments",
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
