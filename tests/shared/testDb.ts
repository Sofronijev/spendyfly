import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "drizzle/migrations";
import { db } from "db";
import { replaceNodeSqliteDatabase } from "tests/shared/nodeSqliteClient";

const resetTestDb = async () => {
  replaceNodeSqliteDatabase();
  db.$client.execSync("PRAGMA foreign_keys = ON;");
  await migrate(db, migrations);
};

/** Gives every test a fresh, migrated database. The test file must also mock expo-sqlite, see nodeSqliteClient.ts. */
export const useTestDb = () => {
  beforeEach(resetTestDb);
};
