import {
  db,
  DbExecutor,
  EditUpcomingPayment,
  NewUpcomingPayment,
  UpcomingPayment,
} from "db";
import {
  categories,
  transactions,
  upcomingPaymentContributions,
  upcomingPaymentInstances,
  upcomingPayments,
  wallet,
} from "db/schema";
import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  gte,
  inArray,
  isNull,
  lt,
  notInArray,
  or,
  SQL,
  sql,
} from "drizzle-orm";
import { addMonths, format, startOfMonth } from "date-fns";
import {
  getTodayIsoThreshold,
  isScheduleFinished,
} from "app/features/upcomingPayments/modules/upcomingPaymentStatus";
import {
  computeVariableEstimates,
  VariableEstimate,
} from "app/features/upcomingPayments/modules/estimateVariableAmounts";
import { pickLinkableInstances } from "app/features/upcomingPayments/modules/pickLinkableInstances";
import { groupInstancesByPayment } from "app/features/upcomingPayments/modules/groupInstancesByPayment";
import { hasScheduleChanged } from "app/features/upcomingPayments/modules/scheduleChange";
import {
  getFirstDueDateOnOrAfter,
  getNextDueDate,
} from "app/modules/upcomingPayments/upcomingPaymentRecurrence";
import { Recurrence } from "app/features/upcomingPayments/modules/types";
import { getCategoryName } from "modules/seedNames";

// Date only, so it compares as text with due dates in any offset
const getMonthStartIso = (monthsAhead: number) =>
  format(addMonths(startOfMonth(new Date()), monthsAhead), "yyyy-MM-dd");

// Enough steps to reach the end of next month for a daily payment (at most 62 days ahead).
const MAX_FORWARD_STEPS = 70;

// How many past instances we backfill before giving up and flagging the payment
// stale. Daily gets more head-room because a long weekend shouldn't trigger
// "Still using this?". Everything else stales after 3 missed cycles.
const BACKFILL_CAP: Record<Recurrence, number> = {
  none: 3,
  daily: 5,
  weekly: 3,
  monthly: 3,
  yearly: 3,
  custom: 3,
};

const countFuturePending = (upcomingPaymentId: number, todayIso: string, executor: DbExecutor) => {
  const row = executor
    .select({ count: sql<number>`COUNT(*)`.mapWith(Number) })
    .from(upcomingPaymentInstances)
    .where(
      and(
        eq(upcomingPaymentInstances.upcomingPaymentId, upcomingPaymentId),
        eq(upcomingPaymentInstances.status, "pending"),
        gte(upcomingPaymentInstances.dueDate, todayIso),
      ),
    )
    .get();
  return row?.count ?? 0;
};

const getLatestDueDate = (upcomingPaymentId: number, executor: DbExecutor) =>
  executor
    .select({ dueDate: upcomingPaymentInstances.dueDate })
    .from(upcomingPaymentInstances)
    .where(eq(upcomingPaymentInstances.upcomingPaymentId, upcomingPaymentId))
    .orderBy(desc(upcomingPaymentInstances.dueDate))
    .limit(1)
    .get()?.dueDate;

const insertInstance = (payment: UpcomingPayment, dueDate: string, executor: DbExecutor) =>
  executor
    .insert(upcomingPaymentInstances)
    .values({ upcomingPaymentId: payment.id, dueDate, expectedAmount: payment.amount ?? null })
    .onConflictDoNothing()
    .run();

const insertNextInstance = (
  upcomingPaymentId: number,
  executor: DbExecutor,
): { dueDate: string } | null => {
  const payment = executor
    .select()
    .from(upcomingPayments)
    .where(eq(upcomingPayments.id, upcomingPaymentId))
    .get();
  if (!payment || !payment.isActive) return null;

  const latestDueDate = getLatestDueDate(upcomingPaymentId, executor);
  if (!latestDueDate) return null;

  const nextDueDate = getNextDueDate(payment, latestDueDate);
  if (!nextDueDate) return null;

  insertInstance(payment, nextDueDate, executor);
  return { dueDate: nextDueDate };
};

// Generates instances through the end of next month, and always at least one future
// pending instance (a yearly payment gets its next one). Stops at endDate. If we're
// catching up from far in the past, stops after BACKFILL_CAP past instances and sets
// staleSince. Safe to call repeatedly: a no-op once full.
// fromDate overrides the latest instance as the anchor: after a schedule change, an
// instance paid ahead on the old schedule must not leave a gap in the new one.
export const ensureWindow = (
  upcomingPaymentId: number,
  executor: DbExecutor = db,
  fromDate?: string,
): void => {
  const payment = executor
    .select()
    .from(upcomingPayments)
    .where(eq(upcomingPayments.id, upcomingPaymentId))
    .get();
  if (!payment || !payment.isActive || payment.staleSince != null) return;

  let latestDueDate = fromDate ?? getLatestDueDate(upcomingPaymentId, executor);
  if (!latestDueDate) return;

  const todayIso = getTodayIsoThreshold();
  const horizonIso = getMonthStartIso(2);
  const backfillCap = BACKFILL_CAP[payment.recurrence];
  let hasFuturePending = countFuturePending(upcomingPaymentId, todayIso, executor) > 0;
  let backfillSteps = 0;

  for (let i = 0; i < backfillCap + MAX_FORWARD_STEPS; i++) {
    const nextDueDate = getNextDueDate(payment, latestDueDate);
    if (!nextDueDate) return;
    if (hasFuturePending && nextDueDate >= horizonIso) return;

    if (latestDueDate < todayIso) {
      if (backfillSteps >= backfillCap) {
        executor
          .update(upcomingPayments)
          .set({ staleSince: new Date().toISOString() })
          .where(eq(upcomingPayments.id, upcomingPaymentId))
          .run();
        return;
      }
      backfillSteps++;
    }

    insertInstance(payment, nextDueDate, executor);
    latestDueDate = nextDueDate;
    if (nextDueDate >= todayIso) hasFuturePending = true;
  }
};

export const addUpcomingPayment = async (payment: NewUpcomingPayment): Promise<void> => {
  db.transaction((tx) => {
    const insertedPayment = tx
      .insert(upcomingPayments)
      .values(payment)
      .returning({ id: upcomingPayments.id })
      .get();

    tx.insert(upcomingPaymentInstances)
      .values({
        upcomingPaymentId: insertedPayment.id,
        dueDate: payment.firstDueDate,
        expectedAmount: payment.amount ?? null,
      })
      .run();

    ensureWindow(insertedPayment.id, tx);
  });
};

const paidCountSql = sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} IN ('paid', 'paidOther') THEN 1 END)`.mapWith(
  Number,
);

const canceledCountSql = sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} = 'canceled' THEN 1 END)`.mapWith(
  Number,
);

// Averages the latest paid instances in the payment's currency, for payments without a set amount
const getVariableEstimates = async (paymentIds: number[]) => {
  if (paymentIds.length === 0) return new Map<number, VariableEstimate>();
  const paidRows = await db
    .select({
      upcomingPaymentId: upcomingPaymentInstances.upcomingPaymentId,
      paidTotal: sql<number | null>`SUM(${transactions.amount})`,
    })
    .from(upcomingPaymentInstances)
    .leftJoin(
      upcomingPaymentContributions,
      eq(upcomingPaymentContributions.instanceId, upcomingPaymentInstances.id),
    )
    .leftJoin(transactions, eq(transactions.id, upcomingPaymentContributions.transactionId))
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .leftJoin(wallet, eq(wallet.walletId, transactions.wallet_id))
    .where(
      and(
        inArray(upcomingPaymentInstances.upcomingPaymentId, paymentIds),
        eq(upcomingPaymentInstances.status, "paid"),
        // No exchange rates: bills paid from a wallet in another currency can't be averaged in
        sql`(COALESCE(${upcomingPayments.currencyCode}, '') = '' OR ${wallet.currencyCode} = ${upcomingPayments.currencyCode})`,
      ),
    )
    .groupBy(upcomingPaymentInstances.id)
    .orderBy(desc(upcomingPaymentInstances.dueDate));
  return computeVariableEstimates(paidRows);
};

export const getUpcomingPaymentById = async (id: number) => {
  const todayIso = getTodayIsoThreshold();
  const [row] = await db
    .select({
      ...getTableColumns(upcomingPayments),
      iconFamily: categories.iconFamily,
      iconName: categories.iconName,
      iconColor: categories.iconColor,
      categoryName: categories.name,
      paidCount: paidCountSql,
      missedCount:
        sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} = 'pending' AND ${upcomingPaymentInstances.dueDate} < ${todayIso} THEN 1 END)`.mapWith(
          Number,
        ),
      canceledCount: canceledCountSql,
      pendingCount:
        sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} = 'pending' AND ${upcomingPaymentInstances.dueDate} >= ${todayIso} THEN 1 END)`.mapWith(
          Number,
        ),
      lastDueDate: sql<string | null>`MAX(${upcomingPaymentInstances.dueDate})`,
    })
    .from(upcomingPayments)
    .innerJoin(categories, eq(categories.id, upcomingPayments.categoryId))
    .leftJoin(
      upcomingPaymentInstances,
      eq(upcomingPaymentInstances.upcomingPaymentId, upcomingPayments.id),
    )
    .where(eq(upcomingPayments.id, id))
    .groupBy(upcomingPayments.id);

  if (!row) return null;
  const historyCount = row.paidCount + row.missedCount + row.canceledCount;
  const estimate =
    row.amount == null ? (await getVariableEstimates([row.id])).get(row.id) : undefined;
  return {
    ...row,
    categoryName: getCategoryName(row.categoryId, row.categoryName),
    historyCount,
    // pendingCount above leaves out missed instances, which are still unsettled
    completed: isScheduleFinished(row, {
      pendingCount: row.pendingCount + row.missedCount,
      lastDueDate: row.lastDueDate,
    }),
    estimatedAmount: estimate?.amount ?? null,
    estimateSampleCount: estimate?.sampleCount ?? 0,
  };
};

export const updateUpcomingPayment = async (
  id: number,
  values: EditUpcomingPayment,
): Promise<void> => {
  const existing = await getUpcomingPaymentById(id);
  if (!existing) throw new Error("Upcoming payment not found");

  const safeValues: EditUpcomingPayment = { ...values };
  if (existing.historyCount > 0) {
    delete safeValues.currencyCode;
    delete safeValues.currencySymbol;
    delete safeValues.firstDueDate;
  }

  const needsRebuild = hasScheduleChanged(existing, safeValues);

  const newAmount = safeValues.amount;

  db.transaction((tx) => {
    tx.update(upcomingPayments).set(safeValues).where(eq(upcomingPayments.id, id)).run();

    if (!needsRebuild) {
      // Missed, paid and canceled instances keep the amount they were due with.
      if (newAmount !== undefined && newAmount !== existing.amount) {
        tx.update(upcomingPaymentInstances)
          .set({ expectedAmount: newAmount })
          .where(
            and(
              eq(upcomingPaymentInstances.upcomingPaymentId, id),
              eq(upcomingPaymentInstances.status, "pending"),
              gte(upcomingPaymentInstances.dueDate, getTodayIsoThreshold()),
            ),
          )
          .run();
      }
      return;
    }

    // User is actively editing the schedule, so the "abandoned?" flag no longer
    // applies. Clear it before rebuild, otherwise ensureWindow would no-op and
    // leave the payment with zero pending instances.
    tx.update(upcomingPayments).set({ staleSince: null }).where(eq(upcomingPayments.id, id)).run();

    const updatedPayment = tx
      .select()
      .from(upcomingPayments)
      .where(eq(upcomingPayments.id, id))
      .get();
    if (!updatedPayment) return;

    // The new schedule applies from today. Missed, paid and canceled instances are history.
    const todayIso = getTodayIsoThreshold();
    tx.delete(upcomingPaymentInstances)
      .where(
        and(
          eq(upcomingPaymentInstances.upcomingPaymentId, id),
          eq(upcomingPaymentInstances.status, "pending"),
          gte(upcomingPaymentInstances.dueDate, todayIso),
        ),
      )
      .run();

    const hasHistory = tx
      .select({ id: upcomingPaymentInstances.id })
      .from(upcomingPaymentInstances)
      .where(eq(upcomingPaymentInstances.upcomingPaymentId, id))
      .limit(1)
      .get();

    // Without history, start at firstDueDate like a new payment, backfill included.
    const startDate = hasHistory
      ? getFirstDueDateOnOrAfter(updatedPayment, todayIso)
      : updatedPayment.firstDueDate;
    if (!startDate) return;

    insertInstance(updatedPayment, startDate, tx);
    ensureWindow(id, tx, startDate);
  });
};

export const softDeleteUpcomingPayment = async (id: number) => {
  await db.update(upcomingPayments).set({ isActive: false }).where(eq(upcomingPayments.id, id));
};

// Permanently removes an archived upcoming payment.
// - cascadeTransactions: false → only the schedule + instances + contributions go.
//   Paid transactions stay in history and lose the link.
// - cascadeTransactions: true → also deletes the linked Transaction rows, which
//   retroactively shifts wallet balances. Run inside a single tx so partial
//   deletes can't strand contributions.
export const hardDeleteUpcomingPayment = async (
  id: number,
  cascadeTransactions: boolean,
): Promise<void> => {
  db.transaction((tx) => {
    if (cascadeTransactions) {
      const linkedTxIds = tx
        .select({ transactionId: upcomingPaymentContributions.transactionId })
        .from(upcomingPaymentContributions)
        .innerJoin(
          upcomingPaymentInstances,
          eq(upcomingPaymentInstances.id, upcomingPaymentContributions.instanceId),
        )
        .where(eq(upcomingPaymentInstances.upcomingPaymentId, id))
        .all();
      for (const row of linkedTxIds) {
        tx.delete(transactions).where(eq(transactions.id, row.transactionId)).run();
      }
    }
    tx.delete(upcomingPayments).where(eq(upcomingPayments.id, id)).run();
  });
};

export const restoreUpcomingPayment = async (id: number): Promise<void> => {
  await db
    .update(upcomingPayments)
    .set({ isActive: true, staleSince: null })
    .where(eq(upcomingPayments.id, id));
  ensureWindow(id);
};

export const cancelUpcomingPaymentInstance = async (instanceId: number) => {
  const [instance] = await db
    .select({ upcomingPaymentId: upcomingPaymentInstances.upcomingPaymentId })
    .from(upcomingPaymentInstances)
    .where(eq(upcomingPaymentInstances.id, instanceId));

  // Only pending instances can be canceled — paid instances are settled and
  // canceling one would orphan its contribution.
  await db
    .update(upcomingPaymentInstances)
    .set({ status: "canceled", canceledAt: new Date().toISOString() })
    .where(
      and(
        eq(upcomingPaymentInstances.id, instanceId),
        eq(upcomingPaymentInstances.status, "pending"),
      ),
    );

  if (instance) {
    ensureWindow(instance.upcomingPaymentId);
  }
};

export const catchUpUpcomingPaymentInstances = async () => {
  const activePayments = await db
    .select({ id: upcomingPayments.id })
    .from(upcomingPayments)
    .where(and(eq(upcomingPayments.isActive, true), isNull(upcomingPayments.staleSince)));

  for (const payment of activePayments) {
    ensureWindow(payment.id);
  }
};

// Caps catch-up so a long-stale daily payment doesn't issue thousands of round-trips
// in a single tap.
const CLEAR_STALE_CATCHUP_LIMIT = 365;

export const clearStaleFlag = async (upcomingPaymentId: number) => {
  db.transaction((tx) => {
    // Reset stale flag first so insertNextInstance / ensureWindow won't skip.
    tx.update(upcomingPayments)
      .set({ staleSince: null })
      .where(eq(upcomingPayments.id, upcomingPaymentId))
      .run();

    const todayIso = getTodayIsoThreshold();

    // Aggressive catch-up: the user explicitly confirmed they're still using it.
    for (let i = 0; i < CLEAR_STALE_CATCHUP_LIMIT; i++) {
      const inserted = insertNextInstance(upcomingPaymentId, tx);
      if (!inserted) break;
      if (inserted.dueDate >= todayIso) break;
    }

    // Then fill the forward window.
    ensureWindow(upcomingPaymentId, tx);
  });
};

// A paid instance is restored by unlinking its transaction, not here.
export const restoreUpcomingPaymentInstance = async (instanceId: number) => {
  await db
    .update(upcomingPaymentInstances)
    .set({ status: "pending", canceledAt: null, paidAt: null })
    .where(
      and(
        eq(upcomingPaymentInstances.id, instanceId),
        inArray(upcomingPaymentInstances.status, ["canceled", "paidOther"]),
      ),
    );
};

export const markInstancePaidOther = async (instanceId: number) => {
  const instance = db
    .select({
      upcomingPaymentId: upcomingPaymentInstances.upcomingPaymentId,
      staleSince: upcomingPayments.staleSince,
    })
    .from(upcomingPaymentInstances)
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .where(
      and(
        eq(upcomingPaymentInstances.id, instanceId),
        eq(upcomingPaymentInstances.status, "pending"),
      ),
    )
    .get();
  if (!instance) return;

  db.transaction((tx) => {
    tx.update(upcomingPaymentInstances)
      .set({ status: "paidOther", paidAt: new Date().toISOString() })
      .where(eq(upcomingPaymentInstances.id, instanceId))
      .run();
    ensureWindow(instance.upcomingPaymentId, tx);
  });

  // Same as paying a stale payment: clearStaleFlag catches up and fills the window
  if (instance.staleSince != null) await clearStaleFlag(instance.upcomingPaymentId);
};

// Signal returned to the caller when a stale flag needs clearing. The catch-up
// loop in clearStaleFlag can run hundreds of iterations, so we never run it
// inside the caller's transaction — the caller invokes it after commit.
export type RecomputeStaleSignal = { clearStaleForPaymentId: number };

/** Transactions and upcoming payments that a bulk delete (category, subcategory) removes. */
export type DeletionScope = { transactions: SQL; upcomingPayments: SQL };

// The foreign keys delete the links of deleted transactions without updating the status,
// so these instances must go through recomputeInstanceStatus after the delete.
export const findInstancesLosingPayment = (executor: DbExecutor, scope: DeletionScope) => {
  const deletedTransactionIds = executor
    .select({ id: transactions.id })
    .from(transactions)
    .where(scope.transactions);
  const deletedPaymentIds = executor
    .select({ id: upcomingPayments.id })
    .from(upcomingPayments)
    .where(scope.upcomingPayments);

  const rows = executor
    .selectDistinct({ id: upcomingPaymentInstances.id, status: upcomingPaymentInstances.status })
    .from(upcomingPaymentContributions)
    .innerJoin(
      upcomingPaymentInstances,
      eq(upcomingPaymentInstances.id, upcomingPaymentContributions.instanceId),
    )
    .where(
      and(
        inArray(upcomingPaymentContributions.transactionId, deletedTransactionIds),
        notInArray(upcomingPaymentInstances.upcomingPaymentId, deletedPaymentIds),
      ),
    )
    .all();

  const ids = rows.map((row) => row.id);
  const stillPaid = ids.length
    ? executor
        .selectDistinct({ id: upcomingPaymentContributions.instanceId })
        .from(upcomingPaymentContributions)
        .where(
          and(
            inArray(upcomingPaymentContributions.instanceId, ids),
            notInArray(upcomingPaymentContributions.transactionId, deletedTransactionIds),
          ),
        )
        .all()
    : [];
  const stillPaidIds = new Set(stillPaid.map((row) => row.id));

  return {
    instanceIds: ids,
    unpaidCount: rows.filter((row) => row.status === "paid" && !stillPaidIds.has(row.id)).length,
  };
};

export const recomputeInstanceStatus = (
  instanceId: number,
  executor: DbExecutor,
): RecomputeStaleSignal | null => {
  const instance = executor
    .select({
      upcomingPaymentId: upcomingPaymentInstances.upcomingPaymentId,
      status: upcomingPaymentInstances.status,
      parentStaleSince: upcomingPayments.staleSince,
    })
    .from(upcomingPaymentInstances)
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .where(eq(upcomingPaymentInstances.id, instanceId))
    .get();
  if (!instance) return null;

  const link = executor
    .select({ id: upcomingPaymentContributions.id })
    .from(upcomingPaymentContributions)
    .where(eq(upcomingPaymentContributions.instanceId, instanceId))
    .limit(1)
    .get();

  const shouldBePaid = link != null;

  if (shouldBePaid && instance.status === "pending") {
    executor
      .update(upcomingPaymentInstances)
      .set({ status: "paid", paidAt: new Date().toISOString() })
      .where(eq(upcomingPaymentInstances.id, instanceId))
      .run();
    if (instance.parentStaleSince != null) {
      return { clearStaleForPaymentId: instance.upcomingPaymentId };
    }
    ensureWindow(instance.upcomingPaymentId, executor);
  } else if (!shouldBePaid && instance.status === "paid") {
    executor
      .update(upcomingPaymentInstances)
      .set({ status: "pending", paidAt: null })
      .where(eq(upcomingPaymentInstances.id, instanceId))
      .run();
    ensureWindow(instance.upcomingPaymentId, executor);
  }
  return null;
};

export const getUpcomingPaymentInstancesWithContributions = async (upcomingPaymentId: number) => {
  const rows = await db
    .select({
      ...getTableColumns(upcomingPaymentInstances),
      transactionAmount: sql<number | null>`SUM(${transactions.amount})`.mapWith((v) =>
        v == null ? null : Number(v),
      ),
      contributionCount: sql<number>`COUNT(${upcomingPaymentContributions.id})`.mapWith(Number),
      // MAX picks one wallet currency per instance — partial multi-wallet
      // payments aren't a supported flow yet, so each instance has at most one.
      paidCurrencyCode: sql<string | null>`MAX(${wallet.currencyCode})`.mapWith((v) =>
        v == null ? null : String(v),
      ),
      paidCurrencySymbol: sql<string | null>`MAX(${wallet.currencySymbol})`.mapWith((v) =>
        v == null ? null : String(v),
      ),
    })
    .from(upcomingPaymentInstances)
    .leftJoin(
      upcomingPaymentContributions,
      eq(upcomingPaymentContributions.instanceId, upcomingPaymentInstances.id),
    )
    .leftJoin(transactions, eq(transactions.id, upcomingPaymentContributions.transactionId))
    .leftJoin(wallet, eq(wallet.walletId, transactions.wallet_id))
    .where(eq(upcomingPaymentInstances.upcomingPaymentId, upcomingPaymentId))
    .groupBy(upcomingPaymentInstances.id)
    .orderBy(desc(upcomingPaymentInstances.dueDate));

  return rows;
};

export const getUpcomingPaymentInstanceWithContext = async (instanceId: number) => {
  const [row] = await db
    .select({
      instanceId: upcomingPaymentInstances.id,
      dueDate: upcomingPaymentInstances.dueDate,
      expectedAmount: upcomingPaymentInstances.expectedAmount,
      status: upcomingPaymentInstances.status,
      upcomingPaymentId: upcomingPayments.id,
      paymentName: upcomingPayments.name,
      paymentDescription: upcomingPayments.description,
      categoryId: upcomingPayments.categoryId,
      typeId: upcomingPayments.typeId,
      currencyCode: upcomingPayments.currencyCode,
      currencySymbol: upcomingPayments.currencySymbol,
    })
    .from(upcomingPaymentInstances)
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .where(eq(upcomingPaymentInstances.id, instanceId));

  if (!row) return null;
  return row;
};

export const getLinkablePendingInstances = async (
  categoryId: number,
  includeInstanceId?: number | null,
) => {
  const activePendingInCategory = and(
    eq(upcomingPayments.isActive, true),
    eq(upcomingPayments.categoryId, categoryId),
    eq(upcomingPaymentInstances.status, "pending"),
  );
  // includeInstanceId bypasses isActive so a transaction already linked to a
  // since-archived payment still shows up in the edit form and can be unlinked.
  const whereClause =
    includeInstanceId != null
      ? or(activePendingInCategory, eq(upcomingPaymentInstances.id, includeInstanceId))
      : activePendingInCategory;

  const rows = await db
    .select({
      instanceId: upcomingPaymentInstances.id,
      upcomingPaymentId: upcomingPayments.id,
      paymentName: upcomingPayments.name,
      dueDate: upcomingPaymentInstances.dueDate,
      expectedAmount: upcomingPaymentInstances.expectedAmount,
      iconFamily: categories.iconFamily,
      iconName: categories.iconName,
      iconColor: categories.iconColor,
      currencyCode: upcomingPayments.currencyCode,
      currencySymbol: upcomingPayments.currencySymbol,
    })
    .from(upcomingPaymentInstances)
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .innerJoin(categories, eq(categories.id, upcomingPayments.categoryId))
    .where(whereClause)
    .orderBy(asc(upcomingPaymentInstances.dueDate));

  const linkable = pickLinkableInstances(rows, getTodayIsoThreshold(), includeInstanceId);
  const estimates = await getVariableEstimates(
    linkable.filter((row) => row.expectedAmount == null).map((row) => row.upcomingPaymentId),
  );
  return linkable.map((row) => ({
    ...row,
    estimatedAmount: estimates.get(row.upcomingPaymentId)?.amount ?? null,
  }));
};

export const getThisMonthInstances = () =>
  getPendingInstances(lt(upcomingPaymentInstances.dueDate, getMonthStartIso(1)));

export const getNextMonthInstances = () =>
  getPendingInstances(
    gte(upcomingPaymentInstances.dueDate, getMonthStartIso(1)),
    lt(upcomingPaymentInstances.dueDate, getMonthStartIso(2)),
  );

// So a yearly or quarterly payment still shows when nothing of it is due this month or next.
export const getLaterInstances = async () => {
  const horizonIso = getMonthStartIso(2);
  const paymentsDueSooner = db
    .select({ id: upcomingPaymentInstances.upcomingPaymentId })
    .from(upcomingPaymentInstances)
    .where(
      and(
        eq(upcomingPaymentInstances.status, "pending"),
        lt(upcomingPaymentInstances.dueDate, horizonIso),
      ),
    );
  const rows = await getPendingInstances(
    gte(upcomingPaymentInstances.dueDate, horizonIso),
    notInArray(upcomingPaymentInstances.upcomingPaymentId, paymentsDueSooner),
  );
  return groupInstancesByPayment(rows);
};

const getPendingInstances = async (...filters: SQL[]) => {
  const rows = await db
    .select({
      id: upcomingPaymentInstances.id,
      upcomingPaymentId: upcomingPaymentInstances.upcomingPaymentId,
      dueDate: upcomingPaymentInstances.dueDate,
      expectedAmount: upcomingPaymentInstances.expectedAmount,
      status: upcomingPaymentInstances.status,
      name: upcomingPayments.name,
      staleSince: upcomingPayments.staleSince,
      recurrence: upcomingPayments.recurrence,
      endDate: upcomingPayments.endDate,
      currencyCode: upcomingPayments.currencyCode,
      currencySymbol: upcomingPayments.currencySymbol,
      iconFamily: categories.iconFamily,
      iconName: categories.iconName,
      iconColor: categories.iconColor,
    })
    .from(upcomingPaymentInstances)
    .innerJoin(
      upcomingPayments,
      eq(upcomingPayments.id, upcomingPaymentInstances.upcomingPaymentId),
    )
    .innerJoin(categories, eq(categories.id, upcomingPayments.categoryId))
    .where(
      and(
        eq(upcomingPayments.isActive, true),
        eq(upcomingPaymentInstances.status, "pending"),
        ...filters,
      ),
    )
    .orderBy(asc(upcomingPaymentInstances.dueDate));

  const estimates = await getVariableEstimates(
    rows.filter((row) => row.expectedAmount == null).map((row) => row.upcomingPaymentId),
  );

  return rows.map((row) => ({
    ...row,
    estimatedAmount: estimates.get(row.upcomingPaymentId)?.amount ?? null,
  }));
};

export const getAllUpcomingPayments = async () => {
  const todayIso = getTodayIsoThreshold();
  const rows = await db
    .select({
      ...getTableColumns(upcomingPayments),
      iconFamily: categories.iconFamily,
      iconName: categories.iconName,
      iconColor: categories.iconColor,
      paidCount: paidCountSql,
      missedCount:
        sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} = 'pending' AND ${upcomingPaymentInstances.dueDate} < ${todayIso} THEN 1 END)`.mapWith(
          Number,
        ),
      pendingCount:
        sql<number>`COUNT(CASE WHEN ${upcomingPaymentInstances.status} = 'pending' THEN 1 END)`.mapWith(
          Number,
        ),
      canceledCount: canceledCountSql,
      instanceCount: sql<number>`COUNT(${upcomingPaymentInstances.id})`.mapWith(Number),
      lastDueDate: sql<string | null>`MAX(${upcomingPaymentInstances.dueDate})`,
    })
    .from(upcomingPayments)
    .innerJoin(categories, eq(categories.id, upcomingPayments.categoryId))
    .leftJoin(
      upcomingPaymentInstances,
      eq(upcomingPaymentInstances.upcomingPaymentId, upcomingPayments.id),
    )
    .groupBy(upcomingPayments.id);

  return rows.map((row) => ({
    ...row,
    completed: isScheduleFinished(row, row),
  }));
};
