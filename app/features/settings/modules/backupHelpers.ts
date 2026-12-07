import { backupStrings } from "constants/strings";

/** An error whose message is safe to show the user as-is. */
export class DatabaseFileError extends Error {
  /** False when the live database may have been changed. */
  readonly dataIntact: boolean;

  constructor(message: string, dataIntact = true) {
    super(message);
    this.dataIntact = dataIntact;
  }
}

export const describeRestoreFailure = (error: unknown, fallback: string) => {
  if (error instanceof DatabaseFileError) {
    return error.dataIntact
      ? `${error.message} ${backupStrings.dataNotReplaced}`
      : error.message;
  }

  return `${fallback} ${backupStrings.dataNotReplaced}`;
};

export const createTimestamp = () => new Date().toISOString().replace(/[:.]/g, "-");

// Minute resolution can repeat, so callers delete the target before writing to it.
export const createBackupFileName = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return `SpendyFly_backup_${date}_${pad(now.getHours())}${pad(now.getMinutes())}.db`;
};

export type Migration = {
  id: number;
  hash: string;
  created_at: number;
};

type ValidationResult = {
  isValid: boolean;
  error?: string;
  missingMigrations?: number;
};

export function validateImportedDatabase(
  currentMigrations: Migration[],
  importedMigrations: Migration[],
): ValidationResult {
  if (importedMigrations.length > currentMigrations.length) {
    return {
      isValid: false,
      error: backupStrings.newerVersion,
    };
  }

  for (let i = 0; i < importedMigrations.length; i++) {
    if (importedMigrations[i].hash !== currentMigrations[i].hash) {
      return {
        isValid: false,
        error: backupStrings.incompatibleVersion,
      };
    }
  }

  return {
    isValid: true,
    error: "",
  };
}
