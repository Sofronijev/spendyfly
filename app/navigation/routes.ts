import { NavigatorScreenParams, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type HomeStackParamList = {
  Balance: undefined;
  Upcoming: undefined;
  Settings: undefined;
};

export type UpcomingPaymentsTab = "active" | "archived";

export type AppStackParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  Transaction: { id?: number; upcomingPaymentInstanceId?: number } | undefined;
  TransactionSearch: undefined;
  WalletSettings: undefined;
  TransferForm: {
    walletId: number;
    editTransferId?: number;
  };
  PinSettings: undefined;
  NumberSeparators: undefined;
  TransactionFilters: undefined;
  CategorySettings: undefined;
  CategoryForm: { id: number } | undefined;
  DashboardSettings: undefined;
  ExportImport: undefined;
  AboutApp: undefined;
  UpcomingPayment: { id?: number; fromManage?: boolean } | undefined;
  UpcomingPaymentDetails: { id: number };
  ManageUpcomingPayments: { tab?: UpcomingPaymentsTab } | undefined;
};

export type AuthStackParamList = {
  PinCode: undefined;
};

export const useAppNavigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>;
