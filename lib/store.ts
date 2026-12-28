import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { ChefStatus } from "./data";

// Visitor-written state lives in ONE signed, httpOnly cookie (see .claude/adr/0001).
// Nothing a visitor does is held in server memory or on disk.
const COOKIE = "mp-admin-state";
// Signing makes the cookie tamper-evident. It is not a credential; override in env if desired.
const SIGNING_KEY = process.env.DEMO_COOKIE_SECRET || "marketplace-admin-demo-v1";

export type Role = "admin" | "moderator";
export type RefundState = "requested" | "approved" | "declined";

/** [ISO timestamp, text, actor] — compact to stay well under 4 KB. */
export type HistEntry = [string, string, string];

export interface RefundRecord {
  amt: number; // cents
  reason: string;
  st: RefundState;
}

export interface DemoState {
  role: Role;
  refunds: Record<string, RefundRecord>;
  chefs: Record<string, { st: ChefStatus; note?: string }>;
  hist: Record<string, HistEntry[]>;
}

export const EMPTY: DemoState = { role: "admin", refunds: {}, chefs: {}, hist: {} };

const MAX_HIST_PER_RECORD = 6;
/** Whole-cookie cap on history entries across ALL records (keep the newest). */
const MAX_HIST_TOTAL = 16;
/** Hard byte budget for the full cookie value (name + payload + signature), below the 4 KB browser limit. */
const MAX_COOKIE_BYTES = 3600;

/** Drop the globally-oldest history entry. Returns false if there was nothing to drop. */
function dropOldestHistory(hist: Record<string, HistEntry[]>): boolean {
  let oldestId: string | null = null;
  let oldestTs = "";
  for (const [id, list] of Object.entries(hist)) {
    if (!list.length) continue;
    if (oldestId === null || list[0][0] < oldestTs) {
      oldestId = id;
      oldestTs = list[0][0];
    }
  }
  if (oldestId === null) return false;
  const rest = hist[oldestId].slice(1);
  if (rest.length) hist[oldestId] = rest;
  else delete hist[oldestId];
  return true;
}

/** Bound the whole state so the encoded cookie always stays under the 4 KB limit. */
export function encodeBounded(state: DemoState): string {
  const hist: Record<string, HistEntry[]> = {};
  let total = 0;
  for (const [id, list] of Object.entries(state.hist)) {
    const kept = list.slice(-MAX_HIST_PER_RECORD);
    if (kept.length) {
      hist[id] = kept;
      total += kept.length;
    }
  }
  while (total > MAX_HIST_TOTAL && dropOldestHistory(hist)) total--;
  let refunds = state.refunds;
  let chefs = state.chefs;
  const encode = () => {
    const payload = Buffer.from(JSON.stringify({ ...state, refunds, chefs, hist }), "utf8").toString("base64url");
    return `${payload}.${sign(payload)}`;
  };
  let value = encode();
  const over = () => COOKIE.length + 1 + value.length > MAX_COOKIE_BYTES;
  while (over() && dropOldestHistory(hist)) value = encode();
  if (over()) {
    // Last resort (e.g. many multi-byte reasons): shorten free text, keep the decisions.
    refunds = Object.fromEntries(Object.entries(refunds).map(([k, r]) => [k, { ...r, reason: r.reason.slice(0, 24) }]));
    chefs = Object.fromEntries(Object.entries(chefs).map(([k, c]) => [k, c.note ? { ...c, note: c.note.slice(0, 24) } : c]));
    value = encode();
  }
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", SIGNING_KEY).update(payload).digest("base64url");
}

export async function readState(): Promise<DemoState> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return EMPTY;
  try {
    const [payload, sig] = raw.split(".");
    if (!payload || !sig) return EMPTY;
    const expected = Buffer.from(sign(payload));
    const got = Buffer.from(sig);
    if (expected.length !== got.length || !timingSafeEqual(expected, got)) return EMPTY;
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<DemoState>;
    return {
      role: parsed.role === "moderator" ? "moderator" : "admin",
      refunds: parsed.refunds ?? {},
      chefs: parsed.chefs ?? {},
      hist: parsed.hist ?? {},
    };
  } catch {
    return EMPTY;
  }
}

/** Only callable from a server action or route handler. */
export async function writeState(next: DemoState): Promise<void> {
  (await cookies()).set(COOKIE, encodeBounded(next), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function resetState(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export function appendHistory(state: DemoState, recordId: string, text: string, actor: string): DemoState {
  const list = [...(state.hist[recordId] ?? []), [new Date().toISOString(), text.slice(0, 140), actor] as HistEntry];
  return { ...state, hist: { ...state.hist, [recordId]: list.slice(-MAX_HIST_PER_RECORD) } };
}
