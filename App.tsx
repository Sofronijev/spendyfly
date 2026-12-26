import React, { useCallback, useEffect } from "react";
import { Alert, AppState, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as SplashScreen from "expo-splash-screen";
import "app/i18n";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import AlertPromptProvider from "components/AlertPrompt/AlertPrompt";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ActionSheetProvider from "components/ActionSheet";
import { PinCodeStatusProvider } from "app/features/pinCode/ui/PinCodeStatusProvider";
import { db, initError } from "db";
import migrations from "drizzle/migrations";
import RootNavigator from "navigation/RootNavigator";
import { ThemeProvider, useAppTheme } from "app/theme/ThemeContext";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DashboardOptionsProvider } from "app/context/DashboardOptions/DashboardOptionsContext";
import { LeftHandedModeProvider } from "app/context/LeftHandedMode/LeftHandedModeContext";
import { catchUpUpcomingPaymentInstances } from "app/services/upcomingPaymentQueries";
import { queryKeys } from "app/queries";
import InitializationRecoveryScreen from "app/features/startup/ui/InitializationRecoveryScreen";
import { restartApp } from "modules/restartApp";
import { runAutoBackupIfDue } from "app/features/settings/modules/autoBackup";
import { errorStrings } from "constants/strings";

// Forms close before the mutation settles, so a failed save would otherwise go unnoticed
const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error) => {
      console.error(error);
      Alert.alert(errorStrings.saveFailed, errorStrings.tryAgain);
    },
  }),
});
SplashScreen.preventAutoHideAsync().catch(() => {});

const AppContent = () => {
  const { success, error: migrationError } = useMigrations(db, migrations);
  const { theme } = useAppTheme();

  // A broken handle also fails migration, so initError wins.
  const error = initError ?? migrationError;
  const errorCode = initError ? "INIT-DB-001" : "INIT-DB-002";
  const isReady = success;

  useEffect(() => {
    if (!isReady) return;
    // Defer one tick so the UI paints before we touch the DB on cold start.
    const handle = setTimeout(() => {
      catchUpUpcomingPaymentInstances()
        .then(() => {
          queryClient.invalidateQueries({ queryKey: [queryKeys.upcomingMonthInstances] });
          queryClient.invalidateQueries({ queryKey: [queryKeys.upcomingPayments] });
        })
        .catch(() => {});
    }, 0);
    return () => clearTimeout(handle);
  }, [isReady]);

  useEffect(() => {
    if (!isReady) return;
    const handle = setTimeout(runAutoBackupIfDue, 0);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") runAutoBackupIfDue();
    });
    return () => {
      clearTimeout(handle);
      subscription.remove();
    };
  }, [isReady]);

  useEffect(() => {
    if (error) console.error("Database initialization failed", error);
  }, [error]);

  const onLayoutRootView = useCallback(async () => {
    if (isReady || error) {
      await SplashScreen.hideAsync();
    }
  }, [error, isReady]);

  const retryInitialization = useCallback(() => restartApp(), []);

  if (error) {
    return (
      <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <SafeAreaProvider>
          <InitializationRecoveryScreen
            onRetry={retryInitialization}
            errorCode={errorCode}
            errorDetail={error?.message}
          />
        </SafeAreaProvider>
      </View>
    );
  }

  if (!isReady) return null;
  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <PinCodeStatusProvider>
              <NavigationContainer theme={theme}>
                <ActionSheetProvider>
                  <RootNavigator />
                </ActionSheetProvider>
                <AlertPromptProvider />
              </NavigationContainer>
            </PinCodeStatusProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </View>
  );
};

const App = () => (
  <ThemeProvider>
    <DashboardOptionsProvider>
      <LeftHandedModeProvider>
        <AppContent />
      </LeftHandedModeProvider>
    </DashboardOptionsProvider>
  </ThemeProvider>
);

export default App;
