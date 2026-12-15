// Keeps Ask Billy inside Cloudflare's free allowances. Before each call that
// could cost money, the API reserves what the call might spend; if that would
// pass a limit, it makes no call. Each reservation is one row in
// secret_limits and stands for one AI Search query: "window" holds when it was
// made, and "hits" the Workers AI neurons it may use until settle() records
// what it used.

export type Limits = { neurons: number; queries: number };

/** What the live site may spend in any 24 hours. */
export const DAILY_LIMITS: Limits = {
  // Workers AI includes 10,000 neurons a day.
  neurons: 8_000,
  // AI Search includes 1,000 queries a month. 29 in any 24 hours keeps any
  // 31 days at 899 or fewer.
  queries: 29,
};

/**
 * What any other host may spend in any 24 hours. `npm run dev` calls the same
 * index and model but keeps its own ledger in the local database, so it gets
 * only the room the live limits leave: 2,000 neurons, and 3 queries a day of
 * the month's spare 101.
 */
export const TESTING_LIMITS: Limits = { neurons: 2_000, queries: 3 };

export type Reservation =
  | { status: "reserved"; id: string; neurons: number }
  | { status: "spent"; retryAt: number | null }
  | { status: "error" };

const MINUTE = 60_000;
const DAY = 1_440 * MINUTE;
// Answers finish in seconds, so a whole reservation younger than this, not
// marked kept, is most likely an answer still running.
const IN_FLIGHT = 2 * MINUTE;
const PREFIX = "ai-spend:";
// A reservation kept at its upper bound because its call failed or didn't
// report its cost. It still counts.
const KEPT = `${PREFIX}kept:`;

type Reserved = Extract<Reservation, { status: "reserved" }>;
type Refusal = { until: number; retryAt: number | null };

// The last refusal of each kind for each database. Until room could come
// back, and for a minute at most, the same reservation is refused without
// reading the database, so a flood of questions at the limit can't use up
// D1's reads.
const refusals = new WeakMap<D1Database, Map<string, Refusal>>();

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/**
 * Reserves one AI Search query and up to `neurons` Workers AI neurons. If that
 * would pass a limit, says when there will be room for a call that needs
 * `retryNeurons`.
 */
export async function reserve(
  db: D1Database,
  limits: Limits,
  neurons: number,
  retryNeurons = neurons,
  now = Date.now(),
): Promise<Reservation> {
  const key = [limits.neurons, limits.queries, neurons, retryNeurons].join();
  const refusal = refusals.get(db)?.get(key);
  if (refusal && now < refusal.until)
    return { status: "spent", retryAt: refusal.retryAt };
  const id = `${PREFIX}${crypto.randomUUID()}`;
  try {
    const [, made] = await db.batch([
      // Spending leaves the limits after a day; delete it then.
      db
        .prepare(
          `DELETE FROM secret_limits WHERE action LIKE '${PREFIX}%' AND "window" <= ?1`,
        )
        .bind(now - DAY),
      // One statement checks and reserves, so concurrent calls can't both
      // take the last of a limit.
      db
        .prepare(
          `INSERT INTO secret_limits (action, "window", hits)
          SELECT ?1, ?2, ?3
          WHERE (
            SELECT COUNT(*) < ?4 AND COALESCE(SUM(hits), 0) + ?3 <= ?5
            FROM secret_limits
            WHERE action LIKE '${PREFIX}%' AND "window" > ?2 - ${DAY}
          )
          RETURNING action`,
        )
        .bind(id, now, neurons, limits.queries, limits.neurons),
    ]);
    if (made.results.length) return { status: "reserved", id, neurons };
    const retryAt = await reopensAt(db, limits, retryNeurons, now);
    let known = refusals.get(db);
    if (!known) refusals.set(db, (known = new Map()));
    known.set(key, {
      until: Math.min(now + MINUTE, retryAt ?? Infinity),
      retryAt,
    });
    return { status: "spent", retryAt };
  } catch (error) {
    console.error("AI spend check failed", { message: message(error) });
    return { status: "error" };
  }
}

/**
 * Records what a reserved call spent. When that is unknown, the reservation
 * keeps its upper bound.
 */
export async function settle(
  db: D1Database,
  reservation: Reserved,
  neurons: number | null,
) {
  if (neurons === null) {
    console.error("AI spend not reported", { reserved: reservation.neurons });
    await keep(db, reservation);
    return;
  }
  if (neurons > reservation.neurons)
    console.error("AI spend passed its reservation", {
      reserved: reservation.neurons,
      neurons,
    });
  try {
    await db
      .prepare("UPDATE secret_limits SET hits = ?2 WHERE action = ?1")
      .bind(reservation.id, neurons)
      .run();
  } catch (error) {
    console.error("AI spend update failed", { message: message(error) });
  }
}

/**
 * Keeps a reservation at its upper bound, marked so that it isn't taken for
 * an answer still running. A reservation already settled is left alone.
 */
export async function keep(db: D1Database, reservation: Reserved) {
  try {
    await db
      .prepare(
        "UPDATE secret_limits SET action = ?2 WHERE action = ?1 AND hits = ?3",
      )
      .bind(
        reservation.id,
        reservation.id.replace(PREFIX, KEPT),
        reservation.neurons,
      )
      .run();
  } catch (error) {
    console.error("AI spend update failed", { message: message(error) });
  }
}

// When there will be room for a call that needs `neurons`, if nothing else is
// spent first. Answers still running hold a whole reservation of that size
// and settle in seconds to a fraction of it, so when they are what's in the
// way, that is soon. Otherwise it is when enough of the last day's spending
// ages out.
async function reopensAt(
  db: D1Database,
  limits: Limits,
  neurons: number,
  now: number,
) {
  try {
    const { results } = await db
      .prepare(
        `SELECT action, "window" AS at, hits FROM secret_limits
        WHERE action LIKE '${PREFIX}%' AND "window" > ?1
        ORDER BY "window"`,
      )
      .bind(now - DAY)
      .all<{ action: string; at: number; hits: number }>();
    let count = results.length;
    let spent = results.reduce((sum, row) => sum + row.hits, 0);
    const running = results
      .filter(
        (row) =>
          !row.action.startsWith(KEPT) &&
          row.at > now - IN_FLIGHT &&
          row.hits === neurons,
      )
      .reduce((sum, row) => sum + row.hits, 0);
    if (
      running &&
      count < limits.queries &&
      spent - running + neurons <= limits.neurons
    )
      return now + IN_FLIGHT;
    for (const row of results) {
      count -= 1;
      spent -= row.hits;
      if (count < limits.queries && spent + neurons <= limits.neurons)
        return row.at + DAY;
    }
    return null;
  } catch (error) {
    console.error("AI spend lookup failed", { message: message(error) });
    return null;
  }
}
