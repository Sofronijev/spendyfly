import { backupStrings } from "constants/strings";
import {
  DatabaseFileError,
  createBackupFileName,
  createTimestamp,
  describeRestoreFailure,
  validateImportedDatabase,
  type Migration,
} from "app/features/settings/modules/backupHelpers";

const migration = (id: number, hash = `hash-${id}`): Migration => ({ id, hash, created_at: id });
const migrations = (count: number) => Array.from({ length: count }, (_, i) => migration(i + 1));

describe("validateImportedDatabase", () => {
  it("accepts a backup from the same app version", () => {
    expect(validateImportedDatabase(migrations(5), migrations(5)).isValid).toBe(true);
  });

  it("accepts a backup from an older app version", () => {
    expect(validateImportedDatabase(migrations(5), migrations(3)).isValid).toBe(true);
  });

  it("rejects a backup from a newer app version and asks to update", () => {
    const result = validateImportedDatabase(migrations(3), migrations(5));
    expect(result.isValid).toBe(false);
    expect(result.error).toBe(backupStrings.newerVersion);
  });

  it("rejects a backup whose migration history differs", () => {
    const imported = [migration(1), migration(2, "other-hash"), migration(3)];
    const result = validateImportedDatabase(migrations(3), imported);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe(backupStrings.incompatibleVersion);
  });

  it("rejects an older backup whose history differs", () => {
    const imported = [migration(1, "other-hash")];
    expect(validateImportedDatabase(migrations(3), imported).isValid).toBe(false);
  });
});

describe("describeRestoreFailure", () => {
  const fallback = "SpendyFly could not load that file.";

  it("reassures the user when the data was not touched", () => {
    const error = new DatabaseFileError("That file is not a SpendyFly backup.");
    expect(describeRestoreFailure(error, fallback)).toBe(
      `That file is not a SpendyFly backup. ${backupStrings.dataNotReplaced}`,
    );
  });

  it("does not claim the data is safe when it may have changed", () => {
    const error = new DatabaseFileError("Restore failed halfway.", false);
    expect(describeRestoreFailure(error, fallback)).toBe("Restore failed halfway.");
  });

  it("shows the fallback instead of technical messages from unknown errors", () => {
    const error = new Error("SQLITE_CORRUPT: database disk image is malformed");
    expect(describeRestoreFailure(error, fallback)).toBe(`${fallback} ${backupStrings.dataNotReplaced}`);
    expect(describeRestoreFailure("something", fallback)).toBe(`${fallback} ${backupStrings.dataNotReplaced}`);
  });
});

describe("backup file names", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  const at = (date: Date) => {
    jest.useFakeTimers();
    jest.setSystemTime(date);
  };

  it("pads single-digit month, day, hour and minute", () => {
    at(new Date(2026, 2, 5, 9, 7));
    expect(createBackupFileName()).toBe("SpendyFly_backup_2026-03-05_0907.db");
  });

  it("handles the last minute of the year and midnight", () => {
    at(new Date(2026, 11, 31, 23, 59));
    expect(createBackupFileName()).toBe("SpendyFly_backup_2026-12-31_2359.db");

    at(new Date(2027, 0, 1, 0, 0));
    expect(createBackupFileName()).toBe("SpendyFly_backup_2027-01-01_0000.db");
  });

  it("uses local time, not UTC", () => {
    at(new Date(2026, 6, 15, 0, 30));
    expect(createBackupFileName()).toBe("SpendyFly_backup_2026-07-15_0030.db");
  });

  it("timestamp has no characters that are invalid in file names", () => {
    at(new Date(2026, 2, 5, 9, 7, 9, 123));
    expect(createTimestamp()).not.toMatch(/[:.\\/]/);
  });
});
