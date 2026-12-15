import { eq, getTableName, type Table } from "drizzle-orm";
import { db, NewTransaction, NewUpcomingPayment } from "db";
import {
  transactions,
  upcomingPaymentContributions,
  upcomingPaymentInstances,
  upcomingPayments,
} from "db/schema";

// Inserts rows into the test database (see testDb.ts) and returns their ids.

const idOf = (row: { id: number } | undefined) => {
  if (!row) throw new Error("Insert returned no row");
  return row.id;
};

export const insertTransaction = (values: Partial<NewTransaction> = {}) =>
  idOf(
    db
      .insert(transactions)
      .values({ amount: -10, categoryId: 3, wallet_id: 1, ...values })
      .returning({ id: transactions.id })
      .get(),
  );

export const insertUpcomingPayment = (values: Partial<NewUpcomingPayment> = {}) =>
  idOf(
    db
      .insert(upcomingPayments)
      .values({
        name: "Payment",
        categoryId: 3,
        firstDueDate: "2026-12-20T00:00:00+01:00",
        ...values,
      })
      .returning({ id: upcomingPayments.id })
      .get(),
  );

/** A due date of the payment, marked paid by the transaction like the app does when paying. */
export const insertPaidInstance = (
  upcomingPaymentId: number,
  transactionId: number,
  dueDate = "2026-12-20T00:00:00+01:00",
) => {
  const instanceId = idOf(
    db
      .insert(upcomingPaymentInstances)
      .values({
        upcomingPaymentId,
        dueDate,
        status: "paid",
        paidAt: "2026-12-20T10:00:00.000Z",
      })
      .returning({ id: upcomingPaymentInstances.id })
      .get(),
  );
  db.insert(upcomingPaymentContributions).values({ instanceId, transactionId }).run();
  return instanceId;
};

export const instanceStatus = (instanceId: number) =>
  db
    .select({ status: upcomingPaymentInstances.status })
    .from(upcomingPaymentInstances)
    .where(eq(upcomingPaymentInstances.id, instanceId))
    .get()?.status;

export const insertPendingInstance = (
  upcomingPaymentId: number,
  dueDate = "2026-12-20T00:00:00+01:00",
) =>
  idOf(
    db
      .insert(upcomingPaymentInstances)
      .values({ upcomingPaymentId, dueDate })
      .returning({ id: upcomingPaymentInstances.id })
      .get(),
  );

/** Makes every write of this kind to the table fail, to check that a multi-step write rolls back. */
export const failWrites = (table: Table, write: "INSERT" | "UPDATE" | "DELETE") => {
  const name = getTableName(table);
  db.$client.execSync(
    `CREATE TRIGGER "fail_${write}_${name}" BEFORE ${write} ON "${name}"
     BEGIN SELECT RAISE(ABORT, 'Write failed in test'); END;`,
  );
};
