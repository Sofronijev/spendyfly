import { DatabaseSync, type SQLInputValue, type StatementSync } from "node:sqlite";

// Stands in for expo-sqlite in DB tests: implements the part of SQLiteDatabase that
// drizzle's expo driver uses, on Node's built-in SQLite. Use it with
// jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const openDatabase = () =>
  new DatabaseSync(":memory:", {
    // Match expo-sqlite: foreign keys start off (db/index.ts turns them on) and
    // double-quoted strings are accepted (the seed migrations use them).
    enableForeignKeyConstraints: false,
    enableDoubleQuotedStringLiterals: true,
  });

let current = openDatabase();

// node:sqlite lives outside Jest's sandbox: its errors fail `instanceof Error` and its
// arrays fail `instanceof Array` in app code. Rethrow and copy them as sandbox values.
const inSandbox = <T>(run: () => T): T => {
  try {
    return run();
  } catch (error) {
    throw new Error(error?.message ?? String(error), { cause: error });
  }
};

const toSqlInput = (value: unknown): SQLInputValue => {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (
    typeof value === "number" ||
    typeof value === "bigint" ||
    typeof value === "string" ||
    value instanceof Uint8Array
  ) {
    return value;
  }
  throw new TypeError(`Unsupported SQLite parameter: ${String(value)}`);
};

const executeSync = (statement: StatementSync, params: unknown[]) => {
  const rows = inSandbox(() =>
    Array.from(statement.all(...params.map(toSqlInput)), (row) => ({ ...row })),
  );
  const info = current
    .prepare("SELECT changes() AS changes, last_insert_rowid() AS lastInsertRowId")
    .get();

  return {
    changes: Number(info?.changes),
    lastInsertRowId: Number(info?.lastInsertRowId),
    getAllSync: () => rows,
    getFirstSync: () => rows[0] ?? null,
  };
};

const executeForRawResultSync = (statement: StatementSync, params: unknown[]) => {
  statement.setReturnArrays(true);
  try {
    const rows = inSandbox(() =>
      Array.from(statement.all(...params.map(toSqlInput)), (row) => Object.values(row)),
    );
    return { getAllSync: () => rows };
  } finally {
    statement.setReturnArrays(false);
  }
};

const client = {
  execSync: (source: string) => inSandbox(() => current.exec(source)),
  prepareSync: (source: string) => {
    const statement = inSandbox(() => current.prepare(source));
    return {
      executeSync: (params: unknown[]) => executeSync(statement, params),
      executeForRawResultSync: (params: unknown[]) => executeForRawResultSync(statement, params),
    };
  },
};

export const expoSqliteMock = { openDatabaseSync: () => client };

/** Replaces the database behind the mocked client with an empty one. */
export const replaceNodeSqliteDatabase = () => {
  current.close();
  current = openDatabase();
};
