import React, { useCallback, useState } from "react";
import { View, Alert, AppState, StyleSheet, ScrollView } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { importBackup, deleteAllData } from "../../modules/exportImport";
import {
  createDatabaseSnapshot,
  restoreDatabaseSnapshot,
  type DatabaseFileResult,
} from "../../modules/databaseFile";
import {
  getAutoBackupStatus,
  runAutoBackupIfDue,
  type AutoBackup,
  type AutoBackupStatus,
} from "../../modules/autoBackup";
import { formatBackupDate } from "modules/timeAndDate";
import ShadowBoxView from "components/ShadowBoxView";
import Label from "components/Label";
import { AppTheme, useThemedStyles } from "app/theme/useThemedStyles";
import CustomButton from "components/CustomButton";
import { restartApp } from "modules/restartApp";
import { useTranslation } from "react-i18next";

const backupTips = ["olderVersions", "newerVersion", "saveFirst", "switchingPhones"] as const;

type BackupAction = "export" | "import" | "restoreLatest" | "restorePrevious" | "retry";

export const DatabaseBackupScreen = () => {
  const { t } = useTranslation();
  const [activeAction, setActiveAction] = useState<BackupAction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [autoBackups, setAutoBackups] = useState<AutoBackupStatus | null>(null);

  const loadAutoBackups = useCallback(() => {
    getAutoBackupStatus()
      .then(setAutoBackups)
      .catch((error) => console.warn("Could not read the automatic backups", error));
  }, []);

  // A backup can run while the screen is away or the app is in the background, so re-read on both.
  useFocusEffect(
    useCallback(() => {
      loadAutoBackups();
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") loadAutoBackups();
      });
      return () => subscription.remove();
    }, [loadAutoBackups]),
  );

  const styles = useThemedStyles(themedStyles);
  const isBusy = activeAction !== null || isDeleting;

  const runExport = async (action: BackupAction, run: () => Promise<DatabaseFileResult>) => {
    setActiveAction(action);
    try {
      const result = await run();

      if (!result.success) {
        Alert.alert(t("error.title"), result.message, [{ text: t("alertButton.ok") }]);
      }
    } catch {
      Alert.alert(t("error.title"), t("backup.exportFailed"), [{ text: t("alertButton.ok") }]);
    } finally {
      setActiveAction(null);
    }
  };

  const runImport = async (action: BackupAction, run: () => Promise<DatabaseFileResult>) => {
    setActiveAction(action);
    try {
      const result = await run();

      if (result.canceled) return;

      if (result.success) {
        promptRestart(result.message);
      } else {
        Alert.alert(t("error.title"), result.message, [{ text: t("alertButton.ok") }]);
      }
    } catch {
      Alert.alert(t("error.title"), t("backup.importFailed"), [{ text: t("alertButton.ok") }]);
    } finally {
      setActiveAction(null);
    }
  };

  // No way to skip it: the app keeps showing old data, and after a delete it has no tables.
  const promptRestart = (message: string) =>
    Alert.alert(
      t("backup.doneTitle"),
      t("backup.restartMessage", { message }),
      [
        {
          text: t("backup.restart"),
          onPress: () => {
            restartApp().catch((error) => {
              console.error("Failed to restart SpendyFly", error);
              Alert.alert(t("error.title"), t("backup.restartFailed"), [
                { text: t("alertButton.ok") },
              ]);
            });
          },
        },
      ],
      { cancelable: false },
    );

  const confirmImport = () =>
    Alert.alert(
      t("backup.replaceTitle"),
      t("backup.replaceMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        {
          text: t("backup.chooseFile"),
          style: "destructive",
          onPress: () => runImport("import", importBackup),
        },
      ],
    );

  const confirmAutoRestore = (action: BackupAction, backup: AutoBackup) => {
    const savedAt = backup.savedAt ? formatBackupDate(backup.savedAt) : null;

    Alert.alert(
      t("backup.autoRestoreTitle"),
      savedAt
        ? t("backup.autoRestoreMessageFrom", { date: savedAt })
        : t("backup.autoRestoreMessage"),
      [
        { text: t("alertButton.cancel"), style: "cancel" },
        {
          text: t("backup.restore"),
          style: "destructive",
          onPress: () =>
            runImport(action, () =>
              restoreDatabaseSnapshot({ uri: backup.uri, name: backup.name }),
            ),
        },
      ],
    );
  };

  const retryAutoBackup = async () => {
    setActiveAction("retry");
    try {
      await runAutoBackupIfDue();
      loadAutoBackups();
    } finally {
      setActiveAction(null);
    }
  };

  const renderAutoBackupRow = (label: string, action: BackupAction, backup: AutoBackup | null) =>
    backup && (
      <View style={styles.autoBackupRow}>
        <View style={styles.autoBackupInfo}>
          <Label style={styles.autoBackupLabel}>{label}</Label>
          <Label style={styles.autoBackupDate}>
            {backup.savedAt ? formatBackupDate(backup.savedAt) : t("backup.unknownDate")}
          </Label>
        </View>
        <CustomButton
          onPress={() => confirmAutoRestore(action, backup)}
          disabled={isBusy}
          title={t("backup.restore")}
          isLoading={activeAction === action}
          size='small'
          outline
        />
      </View>
    );

  const hasBackupProblem = !!(autoBackups?.isStuck || autoBackups?.isLowOnStorage);

  const stuckMessage = () => {
    if (autoBackups?.isLowOnStorage) {
      return t("backup.lowStorage");
    }
    const savedAt = autoBackups?.latest?.savedAt;
    return savedAt
      ? t("backup.stuckSince", { date: formatBackupDate(savedAt) })
      : t("backup.neverWorked");
  };

  const handleDeleteAllData = () => {
    Alert.alert(
      t("backup.deleteAllTitle"),
      t("backup.deleteAllMessage"),
      [
        {
          text: t("alertButton.cancel"),
          style: "cancel",
        },
        {
          text: t("alertButton.delete"),
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            try {
              const result = await deleteAllData();

              if (result.success) {
                promptRestart(result.message);
              } else {
                Alert.alert(t("error.title"), result.message, [{ text: t("alertButton.ok") }]);
              }
            } catch {
              Alert.alert(t("error.title"), t("backup.deleteFailed"), [
                { text: t("alertButton.ok") },
              ]);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ShadowBoxView style={styles.section}>
        <Label style={styles.sectionTitle}>{t("backup.automaticBackup")}</Label>
        <Label style={styles.description}>{t("backup.automaticBackupDescription")}</Label>
        {hasBackupProblem && (
          <View style={styles.stuckBox}>
            <Label style={styles.warning}>{stuckMessage()}</Label>
            <CustomButton
              onPress={retryAutoBackup}
              disabled={isBusy}
              title={t("backup.tryAgain")}
              isLoading={activeAction === "retry"}
              size='small'
              outline
            />
          </View>
        )}
        {autoBackups && !hasBackupProblem && !autoBackups.latest && !autoBackups.previous && (
          <Label style={styles.autoBackupDate}>{t("backup.noAutomaticBackup")}</Label>
        )}
        {renderAutoBackupRow(t("backup.latest"), "restoreLatest", autoBackups?.latest ?? null)}
        {renderAutoBackupRow(
          t("backup.previous"),
          "restorePrevious",
          autoBackups?.previous ?? null,
        )}
      </ShadowBoxView>

      <ShadowBoxView style={styles.section}>
        <Label style={styles.sectionTitle}>{t("backup.saveTitle")}</Label>
        <Label style={styles.description}>{t("backup.saveDescription")}</Label>
        <CustomButton
          onPress={() => runExport("export", createDatabaseSnapshot)}
          disabled={isBusy}
          title={t("backup.saveButton")}
          isLoading={activeAction === "export"}
          type='primary'
          size='small'
        />
      </ShadowBoxView>

      <ShadowBoxView style={styles.section}>
        <Label style={styles.sectionTitle}>{t("backup.loadTitle")}</Label>
        <Label style={styles.description}>{t("backup.loadDescription")}</Label>
        <CustomButton
          onPress={confirmImport}
          disabled={isBusy}
          title={t("backup.loadButton")}
          isLoading={activeAction === "import"}
          size='small'
          outline
        />
      </ShadowBoxView>

      <View style={styles.info}>
        <Label style={styles.infoTitle}>{t("backup.goodToKnow")}</Label>
        {backupTips.map((tip) => (
          <Label key={tip} style={styles.infoText}>
            {t(`backup.tips.${tip}`)}
          </Label>
        ))}
      </View>

      <Label style={styles.dangerZoneTitle}>{t("backup.dangerZone")}</Label>
      <ShadowBoxView style={styles.section}>
        <Label style={styles.sectionTitle}>{t("backup.deleteAllData")}</Label>
        <Label style={styles.description}>{t("backup.deleteAllDescription")}</Label>
        <CustomButton
          onPress={handleDeleteAllData}
          disabled={isBusy}
          title={t("backup.deleteAllData")}
          isLoading={isDeleting}
          type='danger'
          size='small'
          outline
        />
      </ShadowBoxView>
    </ScrollView>
  );
};

const themedStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    content: {
      padding: 16,
      paddingBottom: 40,
    },
    section: {
      padding: 16,
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 10,
    },
    description: {
      fontSize: 14,
      color: theme.colors.muted,
      marginBottom: 15,
    },
    warning: {
      fontSize: 14,
      color: theme.colors.redDark,
      marginBottom: 15,
      fontWeight: "500",
    },
    stuckBox: {
      marginBottom: 15,
      alignItems: "flex-start",
    },
    autoBackupRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
    },
    autoBackupInfo: {
      flexShrink: 1,
      marginRight: 12,
    },
    autoBackupLabel: {
      fontSize: 15,
      fontWeight: "600",
    },
    autoBackupDate: {
      fontSize: 14,
      color: theme.colors.muted,
    },
    info: {
      backgroundColor: theme.colors.info,
      borderRadius: 10,
      padding: 15,
      marginTop: 10,
    },
    dangerZoneTitle: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.redDark,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginTop: 32,
      marginBottom: 8,
      marginLeft: 4,
    },
    infoTitle: {
      fontSize: 16,
      fontWeight: "600",
      marginBottom: 10,
    },
    infoText: {
      fontSize: 13,
      color: theme.colors.grey,
      marginBottom: 5,
      lineHeight: 18,
    },
  });
