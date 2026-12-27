// The app's store API (src/services/db/localStore.ts) over plain arrays in place of the
// phone's SQLite file. The repositories, hooks and screens above it are the app's own.
import { deriveBalanceFromTotals, type BalanceStatus } from "@/lib/balance";
import { normalizeForSearch } from "@/lib/search";
import { inLanguage, OWNER, seed } from "./seed";

type Row = {
  id: string;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
  [f: string]: any;
};
type Entity = "person" | "occasion" | "transaction";
export type LocalRecord = Row;
export const LIST_PAGE_SIZE = 50;
export const DEFAULT_PROFILE = { displayName: null as string | null, currency: "EGP" };

const T: Record<Entity, Row[]> = seed();
const made = new Set([...T.person, ...T.occasion].map((r) => r.id));
let owner = { ...DEFAULT_PROFILE, displayName: OWNER as string | null };
/** Puts the made-up names in this language, but for those the visitor changed. */
export const speak = (lang: string) => {
  for (const [e, fields] of [
    ["person", ["name", "relationship"]],
    ["occasion", ["title"]],
  ] as const)
    T[e] = T[e].map((r) =>
      made.has(r.id)
        ? { ...r, ...Object.fromEntries(fields.map((f) => [f, inLanguage(r[f], lang)])) }
        : r,
    );
  owner = {
    ...owner,
    displayName: inLanguage(owner.displayName, lang) as string | null,
  };
};
let clock = 0;
const stamp = () => new Date(Date.now() + clock++).toISOString();
const live = (e: Entity) => T[e].filter((r) => r.archived_at === null);
const byId = (e: Entity, id: unknown) => T[e].find((r) => r.id === id) ?? null;
const has = (q: string, ...fields: unknown[]) =>
  fields.some((f) => f != null && normalizeForSearch(String(f)).includes(q));
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const page = <X>(rows: X[], p: { limit?: number; offset?: number }) =>
  rows.slice(p.offset ?? 0, (p.offset ?? 0) + (p.limit ?? rows.length));
const sums = (person: string) => {
  let received = 0,
    paid = 0;
  for (const t of live("transaction"))
    if (t.person_id === person)
      t.direction === "RECEIVED"
        ? (received += t.amount_minor)
        : (paid += t.amount_minor);
  return { received: String(received), paid: String(paid) };
};
const statusOf = (person: string) => {
  const s = sums(person);
  const d = Number(s.received) - Number(s.paid);
  return d > 0 ? "positive" : d < 0 ? "negative" : "settled";
};
const named = () =>
  live("transaction")
    .map(
      (t) =>
        ({
          ...t,
          person_name: byId("person", t.person_id)?.name ?? null,
          occasion_title: byId("occasion", t.occasion_id)?.title ?? null,
        }) as Row & { person_name: string | null; occasion_title: string | null },
    )
    .sort(
      (a, b) =>
        cmp(b.transaction_date, a.transaction_date) ||
        cmp(b.created_at, a.created_at) ||
        cmp(a.id, b.id),
    );
const drop = (e: Entity, keep: (r: Row) => boolean) => {
  T[e] = T[e].filter(keep);
};

const summed = (o: Row) => {
  const gifts = live("transaction").filter((t) => t.occasion_id === o.id);
  return {
    ...o,
    transaction_count: gifts.length,
    total_minor: String(gifts.reduce((n, t) => n + t.amount_minor, 0)),
  };
};

const store = {
  list: async (e: Entity, p: { limit?: number; offset?: number } = {}) =>
    page(live(e), p),
  get: async (e: Entity, id: string) => byId(e, id),
  listTransactionsWithNames: async (
    p: { limit?: number; offset?: number; personId?: string; occasionId?: string } = {},
  ) =>
    page(
      named().filter(
        (t) =>
          (p.personId === undefined || t.person_id === p.personId) &&
          (p.occasionId === undefined || t.occasion_id === p.occasionId),
      ),
      p,
    ),
  balances: async () =>
    new Map(
      T.person
        .filter((x) => live("transaction").some((t) => t.person_id === x.id))
        .map((x) => {
          const s = sums(x.id);
          return [
            x.id,
            deriveBalanceFromTotals(BigInt(s.received), BigInt(s.paid)),
          ] as const;
        }),
    ),
  occasionCounts: async () => {
    const m = new Map<string, number>();
    for (const t of live("transaction"))
      if (t.occasion_id) m.set(t.occasion_id, (m.get(t.occasion_id) ?? 0) + 1);
    return m;
  },
  countOccasions: async () => live("occasion").length,
  listPersonsPage: async (
    p: {
      query?: string;
      status?: "all" | BalanceStatus;
      limit?: number;
      offset?: number;
    } = {},
  ) => {
    const q = normalizeForSearch(p.query ?? "");
    const rows = live("person")
      .filter(
        (x) =>
          (!q || has(q, x.name, x.relationship)) &&
          (!p.status || p.status === "all" || statusOf(x.id) === p.status),
      )
      .sort((a, b) => cmp(normalizeForSearch(a.name), normalizeForSearch(b.name)));
    return {
      items: page(rows, p).map((x) => ({ ...x, ...sums(x.id), total: rows.length })),
      total: rows.length,
    };
  },
  countPersonsByStatus: async () => {
    const c = { all: 0, positive: 0, negative: 0, settled: 0 };
    for (const x of live("person")) {
      c.all++;
      c[statusOf(x.id) as "positive"]++;
    }
    return c;
  },
  listOccasionsPage: async (
    p: { query?: string; limit?: number; offset?: number } = {},
  ) => {
    const q = normalizeForSearch(p.query ?? "");
    const rows = live("occasion")
      .filter((o) => !q || has(q, o.title))
      .sort(
        (a, b) =>
          Number(!a.occasion_date) - Number(!b.occasion_date) ||
          cmp(b.occasion_date ?? "", a.occasion_date ?? "") ||
          cmp(b.created_at, a.created_at),
      );
    return {
      items: page(rows, p).map((o) => ({ ...summed(o), total: rows.length })),
      total: rows.length,
    };
  },
  /** The nearest one from today on, else the latest one before it. */
  featuredOccasion: async (today: string) => {
    const dated = live("occasion")
      .filter((o) => o.occasion_date)
      .sort((a, b) => cmp(a.occasion_date, b.occasion_date));
    const o = dated.find((x) => x.occasion_date >= today) ?? dated.at(-1);
    return o ? summed(o) : null;
  },
  recordedTransactions: async () =>
    live("transaction").map((t) => ({
      person_id: t.person_id,
      direction: t.direction,
      amount_minor: t.amount_minor,
      transaction_date: t.transaction_date,
    })),
  listTransactionsPage: async (
    p: {
      query?: string;
      direction?: string;
      personId?: string | null;
      occasionId?: string | null;
      limit?: number;
      offset?: number;
    } = {},
  ) => {
    const q = normalizeForSearch(p.query ?? "");
    const rows = named().filter(
      (t) =>
        (!p.direction || p.direction === "all" || t.direction === p.direction) &&
        (!p.personId || t.person_id === p.personId) &&
        (!p.occasionId || t.occasion_id === p.occasionId) &&
        (!q || has(q, t.person_name, t.occasion_title, t.note)),
    );
    return {
      items: page(rows, p).map((t) => ({ ...t, total: rows.length })),
      total: rows.length,
    };
  },
  countTransactionsByDirection: async () => {
    const r = live("transaction");
    const RECEIVED = r.filter((t) => t.direction === "RECEIVED").length;
    return { all: r.length, RECEIVED, PAID: r.length - RECEIVED };
  },
  writeChange: async (
    e: Entity,
    kind: "create" | "update",
    id: string,
    values: Record<string, unknown>,
  ) => {
    const at = stamp();
    if (kind === "create") {
      const row = {
        id,
        archived_at: null,
        created_at: at,
        updated_at: at,
        ...values,
      } as Row;
      T[e] = [...T[e], row];
      return row;
    }
    T[e] = T[e].map((r) => (r.id === id ? { ...r, ...values, updated_at: at } : r));
    return byId(e, id);
  },
  writeMany: async (
    changes: {
      entity: Entity;
      kind: "create" | "update";
      id: string;
      values: Record<string, unknown>;
    }[],
  ) => {
    for (const c of changes) await store.writeChange(c.entity, c.kind, c.id, c.values);
  },
  remove: async (
    e: Entity,
    id: string,
    { keepTransactions = false }: { keepTransactions?: boolean } = {},
  ) => {
    if (!byId(e, id) || byId(e, id)!.archived_at !== null) return false;
    if (
      e === "person" &&
      keepTransactions &&
      T.transaction.some((t) => t.person_id === id)
    ) {
      T.person = T.person.map((r) =>
        r.id === id
          ? { ...r, phone: null, relationship: null, notes: null, archived_at: stamp() }
          : r,
      );
      return true;
    }
    if (e === "person") drop("transaction", (t) => t.person_id !== id);
    if (e === "occasion")
      T.transaction = T.transaction.map((t) =>
        t.occasion_id === id ? { ...t, occasion_id: null } : t,
      );
    drop(e, (r) => r.id !== id);
    return true;
  },
  profile: async () => owner,
  setProfile: async (p: typeof owner) => {
    owner = p;
  },
  deletedCount: async () => 0,
  changeStamp: async () => String(clock),
  foldLog: async () => undefined,
  serial: async <X>(run: () => Promise<X>) => run(),
  counts: async () => ({
    persons: T.person.length,
    occasions: T.occasion.length,
    transactions: T.transaction.length,
  }),
};
export type LocalStore = typeof store;
export const STORE_FILE = "nuqta.db";
export const openLocalStore = async () => store;
export const requireCurrentStore = () => store;
export const currentStoreOrNull = () => store;
export const listAll = async () => ({ persons: live("person"), transactions: named() });
