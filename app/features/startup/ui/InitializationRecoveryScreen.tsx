import React, { useRef, useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Feather from "@react-native-vector-icons/feather/static";
import CustomButton from "components/CustomButton";
import { useAppTheme } from "app/theme/ThemeContext";
import {
  createDatabaseSnapshot as saveRecoveryDatabase,
  startOverWithFreshDatabase as startOverWithEmptyDatabase,
  restoreDatabaseSnapshot,
  type DatabaseFileResult as RecoveryActionResult,
} from "app/features/settings/modules/databaseFile";
import { importBackup as restoreRecoveryBackup } from "app/features/settings/modules/exportImport";
import { getAutoBackups } from "app/features/settings/modules/autoBackup";
import { formatBackupDate } from "modules/timeAndDate";
import { useTranslation } from "react-i18next";

type RecoveryAction = "retry" | "saveCopy" | "restore" | "autoRestore" | "startOver" | "support";

const SUPPORT_EMAIL = "spendyfly+support@gmail.com";

// Migrations roll back on failure, so the data is intact: no destructive options.
const MIGRATION_ERROR_CODE = "INIT-DB-002";

type InitializationRecoveryScreenProps = {
  onRetry: () => Promise<void>;
  errorCode: string;
  errorDetail?: string;
};

const InitializationRecoveryScreen: React.FC<InitializationRecoveryScreenProps> = ({
  onRetry,
  errorCode,
  errorDetail,
}) => {
  const { t } = useTranslation();
  const { theme } = useAppTheme();
  const [activeAction, setActiveAction] = useState<RecoveryAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [hasActionError, setHasActionError] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [{ latest: autoBackup }] = useState(getAutoBackups);
  const styles = createStyles(theme);
  const isMigrationError = errorCode === MIGRATION_ERROR_CODE;

  const showMessage = (text: string, isError: boolean) => {
    setMessage(text);
    setHasActionError(isError);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const clearMessage = () => {
    setMessage(null);
    setHasActionError(false);
  };

  // `succeededWith`: a restore that worked, so a failed restart doesn't read as data loss.
  const runRetry = async (succeededWith?: string) => {
    setActiveAction("retry");
    clearMessage();

    try {
      await onRetry();
    } catch (error) {
      console.error("Failed to restart SpendyFly", error);
      showMessage(
        succeededWith
          ? t("recovery.restoredRestartFailed", { restoredMessage: succeededWith })
          : t("recovery.restartFailed"),
        !succeededWith,
      );
    } finally {
      setActiveAction(null);
    }
  };

  const runSaveCopy = async () => {
    setActiveAction("saveCopy");
    clearMessage();

    try {
      const result = await saveRecoveryDatabase();
      if (!result.success) showMessage(result.message, true);
    } catch (error) {
      console.error("Recovery action failed", error);
      showMessage(t("recovery.actionFailed"), true);
    } finally {
      setActiveAction(null);
    }
  };

  const runRestoreAction = async (
    action: RecoveryAction,
    restore: () => Promise<RecoveryActionResult>,
  ) => {
    setActiveAction(action);
    clearMessage();

    let restoredWith: string | null = null;

    try {
      const result = await restore();
      if (result.canceled) return;

      showMessage(result.message, !result.success);
      if (result.success) restoredWith = result.message;
    } catch (error) {
      console.error("Recovery restore failed", error);
      showMessage(t("recovery.actionFailed"), true);
    } finally {
      setActiveAction(null);
    }

    if (restoredWith) {
      await runRetry(restoredWith);
    }
  };

  const runRestore = () => runRestoreAction("restore", restoreRecoveryBackup);

  const runStartOver = () => runRestoreAction("startOver", startOverWithEmptyDatabase);

  const autoBackupDate = autoBackup?.savedAt ? formatBackupDate(autoBackup.savedAt) : null;

  const confirmAutoRestore = () => {
    if (!autoBackup) return;

    Alert.alert(
      t("recovery.autoRestoreTitle"),
      autoBackupDate
        ? t("recovery.autoRestoreMessageFrom", { date: autoBackupDate })
        : t("recovery.autoRestoreMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        {
          text: t("recovery.restore"),
          style: "destructive",
          onPress: () =>
            runRestoreAction("autoRestore", () =>
              restoreDatabaseSnapshot({ uri: autoBackup.uri, name: autoBackup.name }),
            ),
        },
      ],
    );
  };

  const confirmRestore = () => {
    Alert.alert(
      t("recovery.loadBackupTitle"),
      t("recovery.loadBackupMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        { text: t("recovery.chooseFile"), style: "destructive", onPress: runRestore },
      ],
    );
  };

  const confirmStartOver = () => {
    Alert.alert(
      t("recovery.startFreshTitle"),
      t("recovery.startFreshMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        { text: t("recovery.saveCopyFirst"), onPress: runSaveCopy },
        { text: t("recovery.startFresh"), style: "destructive", onPress: runStartOver },
      ],
    );
  };

  const emailSupport = async () => {
    setActiveAction("support");
    clearMessage();

    const subject = encodeURIComponent(t("recovery.emailSubject", { errorCode }));
    // Some mail apps drop an over-long mailto link.
    const detail = (errorDetail ?? t("recovery.emailNoDetail")).slice(0, 300);
    const body = encodeURIComponent(t("recovery.emailBody", { errorCode, detail }));

    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
    } catch (error) {
      console.error("Failed to open email app", error);
      showMessage(t("recovery.emailFailed", { email: SUPPORT_EMAIL }), true);
    } finally {
      setActiveAction(null);
    }
  };

  const isBusy = activeAction !== null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={theme.dark ? "light" : "dark"} />
      <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Feather name='alert-triangle' size={20} color={theme.colors.danger} />
            <Text style={styles.title}>{t("recovery.title")}</Text>
          </View>
          <Text style={styles.technicalSummary}>
            {isMigrationError ? t("recovery.migrationSummary") : t("recovery.openSummary")}
          </Text>
          <Text style={styles.description}>
            {isMigrationError ? t("recovery.migrationDescription") : t("recovery.openDescription")}
          </Text>

          {message && (
            <View style={[styles.messageBox, hasActionError && styles.errorMessageBox]}>
              <Text style={[styles.message, hasActionError && styles.errorMessage]}>{message}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <CustomButton
              title={t("recovery.tryAgain")}
              onPress={() => runRetry()}
              disabled={isBusy}
              isLoading={activeAction === "retry"}
            />
            {autoBackup && (
              <CustomButton
                title={
                  autoBackupDate
                    ? t("recovery.restoreAutoBackupFrom", { date: autoBackupDate })
                    : t("recovery.restoreAutoBackup")
                }
                onPress={confirmAutoRestore}
                disabled={isBusy}
                isLoading={activeAction === "autoRestore"}
              />
            )}
            <CustomButton
              title={t("recovery.chooseBackupFile")}
              onPress={confirmRestore}
              disabled={isBusy}
              isLoading={activeAction === "restore"}
            />
          </View>
          <Text style={styles.groupHint}>{t("recovery.tryAgainHint")}</Text>

          <Text style={styles.groupTitle}>{t("recovery.supportTitle")}</Text>
          <Text style={styles.groupHint}>
            {t("recovery.supportHint", { email: SUPPORT_EMAIL })}
          </Text>
          <View style={styles.actions}>
            <CustomButton
              title={t("recovery.saveCopy")}
              onPress={runSaveCopy}
              disabled={isBusy}
              isLoading={activeAction === "saveCopy"}
              outline
            />
            <CustomButton
              title={t("recovery.emailSupport")}
              onPress={emailSupport}
              disabled={isBusy}
              isLoading={activeAction === "support"}
              outline
            />
          </View>

          {!isMigrationError && (
            <>
              <Text style={styles.groupTitle}>{t("recovery.lastResort")}</Text>
              <Text style={styles.groupHint}>{t("recovery.lastResortHint")}</Text>
              <View style={styles.actions}>
                <CustomButton
                  title={t("recovery.startFreshButton")}
                  onPress={confirmStartOver}
                  disabled={isBusy}
                  isLoading={activeAction === "startOver"}
                  type='danger'
                  outline
                />
              </View>
            </>
          )}

          <Text style={styles.errorCode}>{t("recovery.errorCode", { code: errorCode })}</Text>
          {errorDetail && (
            <Text style={styles.errorCode} selectable>
              {errorDetail.slice(0, 300)}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default InitializationRecoveryScreen;

const createStyles = (theme: ReturnType<typeof useAppTheme>["theme"]) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 20,
    },
    card: {
      borderRadius: 20,
      padding: 24,
      backgroundColor: theme.colors.card,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 5,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    title: {
      flexShrink: 1,
      color: theme.colors.text,
      fontSize: 20,
      fontWeight: "700",
      lineHeight: 26,
    },
    technicalSummary: {
      marginTop: 6,
      color: theme.colors.muted,
      fontSize: 13,
      lineHeight: 19,
    },
    description: {
      marginTop: 14,
      color: theme.colors.muted,
      fontSize: 15,
      lineHeight: 22,
    },
    actions: {
      marginTop: 16,
      gap: 12,
    },
    groupTitle: {
      marginTop: 26,
      color: theme.colors.text,
      fontSize: 15,
      fontWeight: "700",
    },
    groupHint: {
      marginTop: 6,
      color: theme.colors.muted,
      fontSize: 13,
      lineHeight: 19,
    },
    messageBox: {
      marginTop: 18,
      borderRadius: 10,
      padding: 12,
      backgroundColor: theme.colors.info,
    },
    errorMessageBox: {
      backgroundColor: `${theme.colors.danger}18`,
    },
    message: {
      color: theme.colors.text,
      fontSize: 13,
      lineHeight: 19,
    },
    errorMessage: {
      color: theme.colors.danger,
    },
    errorCode: {
      marginTop: 12,
      color: theme.colors.muted,
      fontSize: 11,
    },
  });
