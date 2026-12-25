export const errorStrings = {
  tryAgain: "Please try again",
  saveFailed: "Your change could not be saved",
  title: "Error",
};

export const userAuthErrorStrings = {
  storeData: "Error with storing user data",
  removeData: "Error with removing user data",
};

export const alertButtonStrings = {
  cancel: "Cancel",
  delete: "Delete",
  confirm: "Confirm",
  ok: "OK",
};

export const commonStrings = {
  save: "Save",
};

export const dateAndTimeStrings = {
  today: "Today",
  yesterday: "Yesterday",
  tomorrow: "Tomorrow",
  inDays: (count: number) => `in ${count} days`,
  daysAgo: (count: number) => `${count} days ago`,
};

export const navigationStrings = {
  balanceTab: "Balance",
  upcomingTab: "Upcoming",
  upcomingTitle: "Upcoming payments",
  settings: "Settings",
  walletSettings: "Wallet settings",
  pinCode: "Pin Code",
  dashboardSettings: "Dashboard settings",
  numberSeparators: "Number separators",
  filters: "Filters",
  categorySettings: "Category settings",
  addCategory: "Add category",
  backupAndRestore: "Backup & Restore",
  about: "About",
  newUpcomingPayment: "New upcoming payment",
  editUpcomingPayment: "Edit upcoming payment",
  upcomingPayment: "Upcoming payment",
  managePayments: "Manage payments",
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
  recentTransactions: "Recent transactions",
  noRecentTransactions: {
    title: "No transactions",
    subtitle:
      "Tap the plus sign (+) button to start tracking your expenses and incomes to gain better control of your finances.",
  },
  addStartingBalance: "Add starting balance",
  viewAllTransactions: "View all transactions",
  enterAmount: "Enter amount",
  selectCategory: "Select category",
  commentPlaceholder: "Transaction comment",
  balanceCorrectionLimited: "Balance correction is a built-in category with limited editing.",
};

export const balanceStrings = {
  total: "Total",
  walletCount: (count: number) => `${count} ${count === 1 ? "wallet" : "wallets"}`,
  noWallets: "No wallets yet",
  currentBalance: "Current balance",
  transfer: "Transfer",
  adjust: "Adjust",
  balanceTrend: "Balance trend",
  days: (count: number) => `${count} d`,
  balanceChange: (amount: string) => `Balance change: ${amount}`,
  noMonthData: "No data for this month",
};

export const transferStrings = {
  createTransfer: "Create transfer",
  editTransfer: "Edit transfer",
  transferFrom: "Transfer from",
  transferTo: "Transfer to",
  amountFrom: "Amount from",
  amountTo: "Amount to",
  enterAmount: "Enter Amount",
  currencyMismatch:
    "The currencies between wallets do not match. Please manually enter both amounts for the transfer.",
  notPossibleTitle: "Transfer not possible",
  notPossibleMessage:
    "To make a transfer, you need at least two wallets. Please add another wallet to continue",
  transferLabel: "Transfer",
  toWalletDescription: (walletName: string) => `Transfer to ${walletName}`,
  fromWalletDescription: (walletName: string) => `Transfer from ${walletName}`,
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
  invalidAmount: "Please enter a valid number for the amount",
  enterTransactionAmount: "Please enter the transaction amount",
  enterTransferAmount: "Please enter the amount to transfer",
  amountAboveZero: "Amount must be greater than 0",
  chooseCategory: "Please choose a category",
  chooseCorrectionOption: "Balance correction requires selecting an option.",
  selectWallet: "Please select the wallet",
  sameWalletTransfer: "Can't transfer funds to the same wallet",
  labels: {
    date: "Date",
    amount: "Amount",
    category: "Category",
    type: "Type",
    wallet: "Wallet",
    currency: "Currency",
  },
  amountNotNegative: "Amount cannot be negative",
  enterName: "Please enter a name",
  enterNumber: "Enter a number",
  enterInterval: "Enter the interval",
  intervalAboveZero: "Interval must be greater than 0",
  pickIntervalUnit: "Pick an interval unit",
  endAfterStart: "End date must be after the first due date",
  nameRequired: "Name is required",
  nameTooLong: "Name is too long",
  invalidIconFamily: "Invalid icon family",
  iconFamilyRequired: "Icon family is required",
  iconNameRequired: "Icon name is required",
  iconColorRequired: "Icon color is required",
};

export const changeBalanceStrings = {
  title: "Enter the correct balance",
  subtitle:
    "A correction transaction will be created to update your balance. To change it without a transaction, edit the starting balance.",
  correctionDescription: (newBalance: string) => `Balance correction. New balance: ${newBalance}`,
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
  addSubcategory: "+ Add",
  newSubcategoryPrompt: "Add new subcategory name",
  subcategoryCount: (count: number) => `${count} ${count === 1 ? "subcategory" : "subcategories"}`,
  categories: "Categories",
  addCategory: "Add Category",
  editCategory: "Edit category",
  income: "Income",
  expense: "Expense",
  editSubcategoryPrompt: "Edit subcategory name",
  createSubcategoryPrompt: "Create subcategory name",
  subcategoryPlaceholder: "Subcategory name",
  typeChangeInfo:
    "Transaction type change applies to future transactions only. Previously recorded transactions will remain unchanged.",
  subcategories: "Subcategories",
  noSubcategories: "No subcategories yet",
  noSubcategoriesHint: "Tap + to add your first one",
  systemCategoryTitle: "Cannot edit this category",
  systemCategoryMessage:
    "This category is required to correctly track your balance and can’t be edited or deleted.",
};

const pluralS = (count: number) => (count === 1 ? "" : "s");

const recordCounts = (transactions: number, upcomingPayments: number) =>
  [
    transactions ? `${transactions} transaction${pluralS(transactions)}` : null,
    upcomingPayments ? `${upcomingPayments} upcoming payment${pluralS(upcomingPayments)}` : null,
  ]
    .filter(Boolean)
    .join(" and ");

export const deletionStrings = {
  deleteTitle: (name: string) => `Delete "${name}"?`,
  removeTitle: (name: string) => `Remove "${name}"?`,
  cannotBeUndone: "This action cannot be undone.",
  willBeDeleted: (transactions: number, upcomingPayments: number) =>
    `${recordCounts(transactions, upcomingPayments)} will be permanently deleted.`,
  balancesWillChange: "Wallet balances will change.",
  willShowUnpaid: (count: number) =>
    `${count} paid upcoming payment${pluralS(count)} will show as unpaid again.`,
  transfersStay: "Transfers with your other wallets stay in those wallets.",
  subcategoryRecords: (transactions: number, upcomingPayments: number, isSingle: boolean) => {
    const them = isSingle ? "it" : "them";
    return `${recordCounts(transactions, upcomingPayments)} ${isSingle ? "uses" : "use"} this subcategory. Keep ${them} without a subcategory, or delete ${them}?`;
  },
  deletingMarksUnpaid: (count: number, isSingle: boolean) =>
    `Deleting ${isSingle ? "it" : "them"} marks ${count} paid upcoming payment${pluralS(count)} as unpaid again.`,
  keepAll: "Keep all",
  deleteAll: "Delete all",
  keepTransactions: (count: number) => `Keep transaction${pluralS(count)}`,
  deleteTransactions: (count: number) => `Delete transaction${pluralS(count)}`,
  keepPayments: (count: number) => `Keep payment${pluralS(count)}`,
  deletePayments: (count: number) => `Delete payment${pluralS(count)}`,
};

export const walletStrings = {
  newWallet: "New wallet",
  namePrompt: "Give your wallet a name",
  renamePrompt: "Rename your wallet",
  noCurrency: "None",
  balance: "Balance",
  startingBalance: "Starting Balance",
  currency: "Currency",
  color: "Color",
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
  pay: "Pay",
  restore: "Restore",
  paid: "Paid",
  missed: "Missed",
  completed: "Completed",
  archived: "Archived",
  archive: "Archive",
  active: "Active",
  nextDue: "Next due",
  history: "History",
  noHistory: "No history yet",
  due: (date: string) => `Due ${date}`,
  paidOfTotal: (paid: number, total: number) => `${paid} of ${total} paid`,
  paidCount: (count: number) => `${count} paid`,
  archiveTitle: "Archive this upcoming payment?",
  archiveMessage:
    "The schedule will stop. Already-paid transactions will stay in your history. You can restore it later from the Archived tab.",
  deleteTitle: "Delete this payment permanently?",
  deleteMessage:
    "This removes the schedule and its history. Already-paid transactions can stay in your history or be deleted along with the schedule.",
  keepTransactions: "Keep transactions",
  deleteWithTransactions: "Delete with transactions",
  staleTitle: "Still using this?",
  staleMessage:
    "We stopped generating new instances because this payment fell far behind. Confirm you're still using it or archive it.",
  stillUsing: "Still using it",
  emptyMonth: {
    title: "No upcoming payments",
    subtitle: "Add a recurring bill or subscription to keep track of it here.",
    button: "Add upcoming payment",
  },
  emptyActive: {
    title: "No upcoming payments yet",
    subtitle: "Create your first recurring bill or subscription to track it here.",
  },
  emptyArchived: {
    title: "No archived payments",
    subtitle: "Archived payments will appear here once you archive them from the details screen.",
  },
  endDate: "End date",
  noEndDate: "No end date",
  endsOn: "Ends on",
  repeats: "Repeats",
  overdueAndDueToday: (missed: number, dueToday: number) =>
    `${missed} overdue · ${dueToday} due today`,
  overdue: (count: number) => (count === 1 ? "1 payment overdue" : `${count} payments overdue`),
  namedDueToday: (name: string) => `${name} is due today`,
  oneDueToday: "Payment due today",
  dueToday: (count: number) => `${count} payments due today`,
};

export const recurrenceStrings = {
  recurrence: {
    none: "One-time",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    yearly: "Yearly",
    custom: "Custom",
  },
  // Stands alone before the number input, so a translation can use a neutral label ("Interval").
  intervalLabel: "Every",
  unit: {
    day: (count: number) => (count === 1 ? "Day" : "Days"),
    week: (count: number) => (count === 1 ? "Week" : "Weeks"),
    month: (count: number) => (count === 1 ? "Month" : "Months"),
  },
  everyInterval: {
    day: (count: number) => `Every ${count} ${count === 1 ? "day" : "days"}`,
    week: (count: number) => `Every ${count} ${count === 1 ? "week" : "weeks"}`,
    month: (count: number) => `Every ${count} ${count === 1 ? "month" : "months"}`,
  },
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
  tracking: "Tracking",
  wallets: "Wallets",
  categories: "Categories",
  appearance: "Appearance",
  theme: "Theme",
  dashboard: "Dashboard",
  numberSeparators: "Number separators",
  dataAndSecurity: "Data & security",
  backupAndRestore: "Backup and restore",
  pinCode: "Pin code",
  about: "About",
  aboutApp: "About app",
  dashboardItems: {
    showTotalBalance: {
      title: "Total balance",
      description: "Shows your current overall balance across all wallets.",
    },
    showMonthlySummary: {
      title: "Monthly summary",
      description: "An overview of your income and expenses for the current month.",
    },
    showBalanceTrend: {
      title: "Balance trend",
      description: "Visualizes how your balance changes over time.",
    },
    showUpcomingPayments: {
      title: "Payment reminders",
      description: "Shows a reminder when a payment is overdue or due today.",
    },
    showRecentTransactions: {
      title: "Recent transactions",
      description: "Displays your latest transactions at a glance.",
    },
  },
  decimalSeparator: "Decimal Separator",
  chooseDecimalSeparator: "Choose your decimal separator",
  thousandSeparator: "Thousand Separator",
  chooseThousandSeparator: "Choose your thousand separator",
  noSeparator: "None",
  preview: "Preview:",
};

export const backupStrings = {
  dataNotReplaced: "Your existing data was not replaced.",
  newerVersion: "That backup was made with a newer version of SpendyFly. Please update the app, then try again.",
  incompatibleVersion: "That backup does not work with this version of SpendyFly.",
  exportFailed: "An unexpected error occurred during export.",
  importFailed: "Unexpected error during import",
  deleteFailed: "Unexpected error during deletion",
  doneTitle: "Done",
  restartMessage: (message: string) => `${message}\n\nSpendyFly will now restart to finish.`,
  restart: "Restart",
  restartFailed: "Please close and reopen SpendyFly to finish.",
  replaceTitle: "Replace everything?",
  replaceMessage:
    "This replaces every transaction, wallet and category on this phone with what is in the backup file you choose.\n\nSave a backup first if you might still need what is in the app now.",
  chooseFile: "Choose file",
  autoRestoreTitle: "Restore automatic backup?",
  autoRestoreMessage: (savedAt: string | null) =>
    `This replaces every transaction, wallet and category on this phone with the automatic backup${savedAt ? ` from ${savedAt}` : ""}.\n\nAnything added since then will be lost.`,
  restore: "Restore",
  unknownDate: "Unknown date",
  lowStorage:
    "Your phone is almost out of storage, so automatic backup can't run. Free up some space, then tap Try Again.",
  stuckSince: (date: string) =>
    `Automatic backup hasn't worked since ${date}. Use Save Backup to keep a copy.`,
  neverWorked: "Automatic backup hasn't worked yet. Use Save Backup to keep a copy.",
  deleteAllTitle: "Delete everything?",
  deleteAllMessage:
    "This deletes every transaction, wallet and category on this phone, along with the automatic backups. It cannot be undone.\n\nSave a backup first if you might want any of it back.",
  automaticBackup: "Automatic Backup",
  automaticBackupDescription:
    "SpendyFly saves a copy of your data on this phone once a day and keeps the last two copies. Use it if something goes wrong, like deleting data by mistake. It stays on this phone, so to keep your data safe if you lose or change phones, use Save Backup.",
  tryAgain: "Try Again",
  noAutomaticBackup: "No automatic backup yet.",
  latest: "Latest",
  previous: "Previous",
  saveTitle: "Save A Backup",
  saveDescription: "Creates a backup file of all your data that you can save or share.",
  saveButton: "Save Backup",
  loadTitle: "Load A Backup",
  loadDescription: "Loads a backup file and replaces the data currently in the app.",
  loadButton: "Load Backup",
  goodToKnow: "ℹ️ Good to know:",
  tips: [
    "• Backups from older versions of SpendyFly still work, and are brought up to date for you",
    "• A backup from a newer version of SpendyFly cannot be loaded. Update the app first",
    "• Always save a backup before loading one or deleting your data",
    "• Switching phones? Save a backup and load it on the new phone",
  ],
  dangerZone: "Danger zone",
  deleteAllData: "Delete All Data",
  deleteAllDescription:
    "Permanently deletes all your data from the app. This cannot be undone, so save a backup first.",
  fileDamaged: "That file is damaged, so SpendyFly cannot open it.",
  recordsBroken: "Some records in that file are broken, so SpendyFly cannot open it.",
  databaseInUse:
    "The database could not be copied because it is still in use. Close and reopen SpendyFly, then try again.",
  notDatabaseFile: "That file is not a database file.",
  notBackupFile: "That file is not a SpendyFly backup.",
  dataLocationMissing: "SpendyFly could not find where your data is stored.",
  startingFresh: "Starting fresh. Restarting SpendyFly…",
  setAsideFailed: "SpendyFly could not put your old data aside. Please try again.",
  partialRestore:
    "Something went wrong partway through, so the data on this phone may be incomplete. Load a backup file to put it right.",
  shareDialogTitle: "Save your SpendyFly data",
  noDataToSave: "There is no data on this device to save.",
  copyFailed: "Your data could not be copied.",
  sharingUnavailable: "Sharing files is not available on this device.",
  snapshotFailed: "The copy could not be made. Your existing data was not changed.",
  restoreCanceled: "Restore canceled.",
  importCanceled: "Import canceled",
  restored: "Your data was restored.",
  loadFailed: "SpendyFly could not load that file.",
  loadFailedNotReplaced: "SpendyFly could not load that file. Your existing data was not replaced.",
  allDataDeleted: "All your data has been deleted.",
  deleteError: (detail: string) => `Delete error: ${detail}`,
  unknownError: "Unknown error",
};

export const aboutStrings = {
  appName: "SpendyFly",
  version: (version: string) => `Version ${version}`,
  appStore: "App Store",
  playStore: "Play Store",
  aboutTitle: "About the App",
  aboutText:
    "The app was created to help track personal finances in a simple way.\n\nIt was originally built for personal use and later published for anyone who might find it useful for managing their budget and expenses.\n\nThis is a solo project, designed and developed by Miloš S.\n\nSpecial thanks to my wife, a fruit fly scientist, for her help with the app name and logo.",
  privacyTitle: "Privacy & Disclaimer",
  privacyText:
    "All data entered into the app is stored locally on your device. The app does not collect, share, or send any personal information to external servers.\n\nSpendyFly saves a backup on this phone once a day. To keep your data safe if you lose or change phones, use Save Backup in Settings and keep the file somewhere else.\n\nThis app is for personal budgeting and informational purposes only and does not provide financial advice. Please consult a financial professional for investment decisions.",
  builtWithTitle: "Built With",
  builtWithText:
    "This app is powered by modern, open-source technologies:\n\n• React Native & Expo\n• SQLite & Drizzle ORM\n• React Navigation\n• TanStack Query\n• Formik & Yup",
  feedbackTitle: "Feedback & Support",
  feedbackText: "If you have suggestions, feedback, or notice an issue, feel free to reach out:",
  reviewText: (storeName: string) =>
    `\nIf you enjoy using the app, leaving a review on the ${storeName} is greatly appreciated!`,
  leaveReview: "Leave a Review",
};

export const pinStrings = {
  never: "Never",
  seconds: (count: number) => `${count} seconds`,
  minutes: (count: number) => (count === 1 ? "1 minute" : `${count} minutes`),
  loadFailedTitle: "Failed to load PIN settings",
  loadFailedMessage: "Please try setting up a new PIN if the issue persists.",
  unlockTitle: "Unlock with pin code",
  wrongPin: "The PIN you entered is incorrect.",
  setPinTitle: "Set Your PIN",
  setPinMessage:
    "Please create a PIN between 4 and 8 digits.\nOnly numbers are allowed (no symbols or decimals).\n\nMake sure to write it down or save it safely. If you lose it, you won't be able to reset it, and all your data will be lost.",
  securityNoticeTitle: "Important Security Notice",
  securityNoticeText:
    "Please write down or save your PIN securely. If you lose it, there is no way to reset it, and you will lose all your data permanently.",
  enablePin: "Enable PIN Lock",
  enablePinDescription: "Secure your app with a PIN code",
  pinCode: "PIN Code",
  notSet: "Not set",
  selectTime: "Select time",
  autoLock: "Auto-Lock Timer",
  autoLockDescription: "Lock after inactivity",
  removePin: "Remove PIN",
};

export const sheetStrings = {
  pickColor: "Pick a color",
  selectCurrency: "Select a currency",
  removeCurrency: "Remove",
  chooseIcon: "Choose icon",
  pickCategory: "Pick category",
  pickCategories: "Pick categories",
  choose: "Choose",
};

export const recoveryStrings = {
  restoredRestartFailed: (restoredMessage: string) =>
    `${restoredMessage} Please close SpendyFly and open it again to see your data.`,
  restartFailed: "SpendyFly could not restart on its own. Please close the app and open it again.",
  actionFailed: "That did not work. Please try again.",
  autoRestoreTitle: "Restore automatic backup?",
  autoRestoreMessage: (date: string | null) =>
    `This replaces everything currently on this phone with the automatic backup${date ? ` from ${date}` : ""}.\n\nAnything added since then will be lost.`,
  restore: "Restore",
  loadBackupTitle: "Load a backup?",
  loadBackupMessage:
    "This replaces everything currently on this phone with what is in the backup file you choose.\n\nIf you might still need what is on the phone now, save a copy of it first.",
  chooseFile: "Choose file",
  startFreshTitle: "Start fresh?",
  startFreshMessage:
    "SpendyFly will open with nothing in it. Your transactions, wallets and categories will not be in the app any more.\n\nYour old data is kept on this phone rather than deleted. Send a copy to support first so it can be repaired and loaded back later.",
  saveCopyFirst: "Save a copy first",
  startFresh: "Start fresh",
  emailSubject: (errorCode: string) => `SpendyFly startup problem (${errorCode})`,
  emailBody: (errorCode: string, detail: string) =>
    `SpendyFly could not start.\n\nError code: ${errorCode}\nDetails: ${detail}\n\nPlease attach the SpendyFly_backup file you saved with "Save A Copy", if you have one.\n\nWhat happened before the problem:\n`,
  emailNoDetail: "none",
  emailFailed: (email: string) => `Could not open an email app. Please email ${email}.`,
  title: "SpendyFly couldn't load your data",
  migrationSummary: "The database could not be updated to the latest version.",
  openSummary: "The database file could not be opened.",
  migrationDescription:
    "Your data is still here and most likely fine. Don't uninstall the app or clear its storage, or your data is gone for good.",
  openDescription:
    "Your data is still here. Nothing has been deleted, but don't uninstall the app or clear its storage, or it's gone for good. Usually happens when the app is closed or the phone loses power while saving, when storage runs low, or when a phone-cleaner app interferes.",
  tryAgain: "Try Again",
  restoreAutoBackup: (date: string | null) =>
    date ? `Restore Automatic Backup (${date})` : "Restore Automatic Backup",
  chooseBackupFile: "Choose A Backup File",
  tryAgainHint:
    "Try again first. Loading a backup brings everything back to how it was when the backup was made, so anything added since then will be lost.",
  supportTitle: "Send your data to support",
  supportHint: (email: string) =>
    `No backup? Save a copy first, then email it to ${email} as an attachment. We will try to repair it and send it back for you to load.`,
  saveCopy: "Save A Copy",
  emailSupport: "Email Support",
  lastResort: "Last resort",
  lastResortHint: "Starts empty. Your old data stays on the phone.",
  startFreshButton: "Start Fresh",
  errorCode: (code: string) => `Error code: ${code}`,
};
