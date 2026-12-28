import "server-only";
import { BOOKINGS, CHEFS, PLATFORM_FEE_RATE, chefById, totalCents, type Booking, type BookingStatus, type Chef, type ChefStatus } from "./data";
import type { DemoState, RefundRecord } from "./store";

export interface HistoryItem {
  at: string;
  text: string;
  actor: string;
  visitor: boolean;
}

export interface EffectiveBooking {
  id: string;
  chefId: string;
  chefName: string;
  customer: string;
  date: string;
  status: BookingStatus;
  totalCents: number;
  refundedCents: number;
  refund?: RefundRecord;
  items: Booking["items"];
  history: HistoryItem[];
  refundable: boolean;
  notRefundableReason?: string;
}

function mergeHistory(seed: { at: string; text: string; actor: string }[], visitor: [string, string, string][] = []): HistoryItem[] {
  return [
    ...seed.map((e) => ({ ...e, visitor: false })),
    ...visitor.map(([at, text, actor]) => ({ at, text, actor, visitor: true })),
  ].sort((a, b) => a.at.localeCompare(b.at));
}

export function effectiveBooking(b: Booking, state: DemoState): EffectiveBooking {
  const refund = state.refunds[b.id];
  const total = totalCents(b);
  let status = b.status;
  let refundedCents = b.seededRefundCents ?? 0;
  if (refund?.st === "approved") {
    status = "refunded";
    refundedCents += refund.amt;
  }
  let notRefundableReason: string | undefined;
  if (status === "cancelled") notRefundableReason = "This booking is not refundable: it was cancelled before any charge was captured.";
  else if (status === "refunded") notRefundableReason = "This booking is not refundable: a refund has already been issued.";
  else if (refund?.st === "requested") notRefundableReason = "A refund request is already awaiting a decision.";
  return {
    id: b.id,
    chefId: b.chefId,
    chefName: chefById(b.chefId)?.name ?? b.chefId,
    customer: b.customer,
    date: b.date,
    status,
    totalCents: total,
    refundedCents,
    refund,
    items: b.items,
    history: mergeHistory(b.history, state.hist[b.id]),
    refundable: !notRefundableReason,
    notRefundableReason,
  };
}

export function allBookings(state: DemoState): EffectiveBooking[] {
  return BOOKINGS.map((b) => effectiveBooking(b, state));
}

export function findBooking(id: string, state: DemoState): EffectiveBooking | undefined {
  const b = BOOKINGS.find((x) => x.id === id);
  return b ? effectiveBooking(b, state) : undefined;
}

export function filterBookings(list: EffectiveBooking[], status?: string, q?: string): EffectiveBooking[] {
  const needle = (q ?? "").trim().toLowerCase();
  return list.filter(
    (b) =>
      (!status || status === "all" || b.status === status) &&
      (!needle || b.customer.toLowerCase().includes(needle) || b.chefName.toLowerCase().includes(needle)),
  );
}

export function payoutSplit(totalCents: number, refundedCents: number) {
  const netGross = Math.max(0, totalCents - refundedCents);
  const fee = Math.round(netGross * PLATFORM_FEE_RATE);
  return { netGross, fee, chef: netGross - fee };
}

export interface ChefPayout {
  chefId: string;
  chefName: string;
  bookings: number;
  grossCents: number;
  refundsCents: number;
  feeCents: number;
  netCents: number;
}

/** Computed on the server from seed bookings + this visitor's approved refunds. */
export function payoutSummary(state: DemoState): ChefPayout[] {
  const list = allBookings(state).filter((b) => b.status !== "cancelled");
  return CHEFS.map((c) => {
    const mine = list.filter((b) => b.chefId === c.id);
    const gross = mine.reduce((s, b) => s + b.totalCents, 0);
    const refunds = mine.reduce((s, b) => s + b.refundedCents, 0);
    const { fee, chef } = payoutSplit(gross, refunds);
    return { chefId: c.id, chefName: c.name, bookings: mine.length, grossCents: gross, refundsCents: refunds, feeCents: fee, netCents: chef };
  });
}

export interface EffectiveChef extends Omit<Chef, "history"> {
  history: HistoryItem[];
}

export function effectiveChefs(state: DemoState): EffectiveChef[] {
  return CHEFS.map((c) => {
    const o = state.chefs[c.id];
    const status: ChefStatus = o?.st ?? c.status;
    return { ...c, status, note: o ? o.note : c.note, history: mergeHistory(c.history, state.hist[c.id]) };
  });
}
