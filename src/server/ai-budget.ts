// Keeps Ask Billy inside Cloudflare's free allowances. Before each call that
// could cost money, the API reserves what the call might spend; if that would
// pass its budget, it makes no call. Each budget keeps its reservations in a
// D1 database of its own, as rows of a `spend` table. A row is one AI Search
// query and the Workers AI neurons the call may use, until it finishes and
// records what it used.

export type Budget = {
  neurons: number;
  queries: number;
  /** Whether answers pause after failures. */
  pauses: boolean;
};

/** What the live site may spend in any 24 hours. */
export const LIVE_BUDGET: Budget = {
  // Workers AI includes 10,000 neurons a day.
  neurons: 8_000,
  // AI Search includes 1,000 queries a month. With testing's 3, 28 a day
  // keeps any 31 days at 961, which leaves 39 for checks made outside the
  // site.
  queries: 28,
  pauses: true,
};

/**
 * What every machine's `npm run dev` may spend in any 24 hours, all together:
 * the room the live budget leaves. It doesn't pause: two failed answers fill
 * it, so a pause saves it nothing, and a developer retrying needs to see the
 * failure.
 */
export const TESTING_BUDGET: Budget = {
  neurons: 2_000,
  queries: 3,
  pauses: false,
};

export type Reservation =
  | { status: "reserved"; id: string; neurons: number }
  | { status: "spent"; retryAt: number | null }
  | { status: "error" };

export type Reserved = Extract<Reservation, { status: "reserved" }>;

/** Recent answers failed, so no answer is tried until `until`. */
export type Paused = { status: "paused"; until: number };

type Row = { at: number; kind: string; state: string; neurons: number };
type Refusal = { until: number; retryAt: number | null };
type Pause = { recheck: number; until: number };

const MINUTE = 60_000;
const DAY = 1_440 * MINUTE;
// Answers finish in seconds. One still reserved after this has stopped
// without finishing, or soon will: the runtime gives a request whose visitor
// left 30 seconds more.
const IN_FLIGHT = 2 * MINUTE;
// A failed answer keeps its whole reservation, since it can't be proven free,
// so an outage could spend the day's room on failures within minutes. After a
// failure no answer is tried for 5 minutes, doubled for each failure in a row
// up to an hour.
const PAUSE = 5 * MINUTE;
const LONGEST_PAUSE = 60 * MINUTE;
// Failures further apart than this aren't in a row: when last night's outage
// ended with no question since, this morning's first failure pauses answers
// for 5 minutes, not an hour. Failures reserved less than IN_FLIGHT apart ran
// at the same time, so they count once.
const LAPSE = 2 * LONGEST_PAUSE;
// 5 minutes doubled four times is past an hour, so five failures in a row
// reach the longest pause; ten rows find five even when some came together.
const FAILURES_READ = 10;

// The last refusal of each kind, and the end of a pause, for each database.
// Until room could come back, or the pause ends, and for a minute at most,
// the same request gets the same answer without reading the database, so a
// flood of questions can't use up D1's reads.
const refusals = new WeakMap<D1Database, Map<string, Refusal>>();
const pauses = new WeakMap<D1Database, Pause>();

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const total = (rows: Row[]) => rows.reduce((sum, row) => sum + row.neurons, 0);

/**
 * Reserves one AI Search query and up to `neurons` Workers AI neurons for an
 * answer, unless recent answers failed and the budget pauses.
 */
export function reserveAnswer(
  db: D1Database,
  budget: Budget,
  neurons: number,
): Promise<Reservation | Paused> {
  return reserve(db, budget, "answer", neurons, neurons);
}

/**
 * Reserves one AI Search query for a search, which spends no neurons. If that
 * is refused, says when there will be room for a call that needs
 * `retryNeurons`.
 */
export function reserveSearch(
  db: D1Database,
  budget: Budget,
  retryNeurons: number,
): Promise<Reservation> {
  return reserve(db, budget, "search", 0, retryNeurons);
}

/**
 * Records what a reserved answer spent. When that is unknown, it keeps its
 * whole reservation.
 */
export async function settle(
  db: D1Database,
  reservation: Reserved,
  neurons: number | null,
) {
  if (neurons === null)
    console.error("AI spend not reported", { reserved: reservation.neurons });
  else if (neurons > reservation.neurons)
    console.error("AI spend passed its reservation", {
      reserved: reservation.neurons,
      neurons,
    });
  await finish(db, reservation, "settled", neurons ?? reservation.neurons);
}

/**
 * Records that a reserved answer failed. It keeps its whole reservation, and
 * answers pause for a while.
 */
export function recordFailure(db: D1Database, reservation: Reserved) {
  return finish(db, reservation, "failed", reservation.neurons);
}

function reserve(
  db: D1Database,
  budget: Budget,
  kind: "answer",
  neurons: number,
  retryNeurons: number,
): Promise<Reservation | Paused>;
function reserve(
  db: D1Database,
  budget: Budget,
  kind: "search",
  neurons: number,
  retryNeurons: number,
): Promise<Reservation>;
async function reserve(
  db: D1Database,
  budget: Budget,
  kind: "answer" | "search",
  neurons: number,
  retryNeurons: number,
): Promise<Reservation | Paused> {
  const now = Date.now();
  const key = [budget.neurons, budget.queries, kind, retryNeurons].join();
  const refusal = refusals.get(db)?.get(key);
  if (refusal && now < refusal.until)
    return { status: "spent", retryAt: refusal.retryAt };
  const pausing = kind === "answer" && budget.pauses;
  const pause = pausing ? pauses.get(db) : undefined;
  if (pause && now < pause.recheck)
    return { status: "paused", until: pause.until };
  const id = crypto.randomUUID();
  try {
    if (pausing) {
      const until = await pausedUntil(db, now);
      if (now < until) {
        console.warn("Answers paused after failures", {
          until: new Date(until).toISOString(),
        });
        pauses.set(db, { recheck: Math.min(until, now + MINUTE), until });
        return { status: "paused", until };
      }
    }
    const [, made] = await db.batch([
      // Spending leaves the budget after a day; delete it then.
      db.prepare("DELETE FROM spend WHERE at <= ?1").bind(now - DAY),
      // One statement checks and reserves, so concurrent calls can't both
      // take the last of the budget. A search's cost is known up front, so it
      // starts settled.
      db
        .prepare(
          `INSERT INTO spend (id, at, kind, state, neurons)
          SELECT ?1, ?2, ?3, ?4, ?5
          WHERE (
            SELECT COUNT(*) < ?6 AND COALESCE(SUM(neurons), 0) + ?5 <= ?7
            FROM spend
            WHERE at > ?2 - ${DAY}
          )
          RETURNING id`,
        )
        .bind(
          id,
          now,
          kind,
          kind === "answer" ? "reserved" : "settled",
          neurons,
          budget.queries,
          budget.neurons,
        ),
    ]);
    if (made.results.length) return { status: "reserved", id, neurons };
    const retryAt = await reopensAt(db, budget, retryNeurons, now);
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

// An answer finishes once, so a late settle can't undo a failure, or the
// other way round.
async function finish(
  db: D1Database,
  reservation: Reserved,
  state: "settled" | "failed",
  neurons: number,
) {
  try {
    await db
      .prepare(
        "UPDATE spend SET state = ?2, neurons = ?3 WHERE id = ?1 AND state = 'reserved'",
      )
      .bind(reservation.id, state, neurons)
      .run();
  } catch (error) {
    console.error("AI spend update failed", { message: message(error) });
  }
}

// Until when answers wait after the failures in a row among the latest
// answers; 0 if the latest succeeded. An answer still reserved after
// IN_FLIGHT stopped without finishing, so it counts as a failure.
async function pausedUntil(db: D1Database, now: number) {
  const { results } = await db
    .prepare(
      `SELECT at, state FROM spend
      WHERE kind = 'answer' AND (state != 'reserved' OR at <= ?1) AND at > ?2
      ORDER BY at DESC, rowid DESC
      LIMIT ${FAILURES_READ}`,
    )
    .bind(now - IN_FLIGHT, now - DAY)
    .all<Pick<Row, "at" | "state">>();
  let failures = 0;
  let later: number | null = null;
  for (const row of results) {
    if (row.state === "settled") break;
    if (later !== null && later - row.at > LAPSE) break;
    if (later === null || later - row.at >= IN_FLIGHT) failures += 1;
    later = row.at;
  }
  if (!failures) return 0;
  return results[0].at + Math.min(PAUSE * 2 ** (failures - 1), LONGEST_PAUSE);
}

// When there will be room for a call that needs `neurons`, if nothing else is
// spent first. Answers still running hold a whole reservation and settle in
// seconds. If they would leave room settling at the cheapest answer that
// reported its cost in the last day, or at nothing if none has, that is soon:
// a visitor told "soon" too early is told again, but one told "tomorrow" too
// early is gone. Otherwise it is when enough of the last day's spending ages
// out.
async function reopensAt(
  db: D1Database,
  budget: Budget,
  neurons: number,
  now: number,
) {
  try {
    const { results } = await db
      .prepare(
        `SELECT at, kind, state, neurons FROM spend
        WHERE at > ?1
        ORDER BY at, rowid`,
      )
      .bind(now - DAY)
      .all<Row>();
    let count = results.length;
    let spent = total(results);
    const answers = results.filter((row) => row.kind === "answer");
    const running = answers.filter(
      (row) => row.state === "reserved" && row.at > now - IN_FLIGHT,
    );
    if (running.length && count < budget.queries) {
      // An answer settled at its whole reservation didn't report its cost.
      const reported = answers
        .filter((row) => row.state === "settled" && row.neurons < neurons)
        .map((row) => row.neurons);
      const cheapest = reported.length ? Math.min(...reported) : 0;
      if (
        spent - total(running) + running.length * cheapest + neurons <=
        budget.neurons
      )
        return now + IN_FLIGHT;
    }
    for (const row of results) {
      count -= 1;
      spent -= row.neurons;
      if (count < budget.queries && spent + neurons <= budget.neurons)
        return row.at + DAY;
    }
    return null;
  } catch (error) {
    console.error("AI spend lookup failed", { message: message(error) });
    return null;
  }
}
