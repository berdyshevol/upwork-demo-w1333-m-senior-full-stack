"use server";

import { revalidatePath } from "next/cache";
import { CHEFS, formatUSD } from "@/lib/data";
import { findBooking } from "@/lib/domain";
import { appendHistory, readState, resetState, writeState, type Role } from "@/lib/store";

export interface ActionResult {
  ok?: boolean;
  error?: string;
}

export async function setRole(role: Role): Promise<void> {
  const state = await readState();
  await writeState({ ...state, role: role === "moderator" ? "moderator" : "admin" });
  revalidatePath("/", "layout");
}

export async function resetDemo(): Promise<void> {
  await resetState();
  revalidatePath("/", "layout");
}

/** FR4: any role may request a refund; validated server-side against the seeded total. */
export async function requestRefund(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const bookingId = String(form.get("bookingId") ?? "");
  const amountRaw = String(form.get("amount") ?? "").trim();
  const reason = String(form.get("reason") ?? "").trim();

  const state = await readState();
  const booking = findBooking(bookingId, state);
  if (!booking) return { error: "Booking not found." };
  if (!booking.refundable) return { error: booking.notRefundableReason };

  if (!/^\d+(\.\d{1,2})?$/.test(amountRaw)) return { error: "Enter a refund amount in dollars, e.g. 40 or 40.50." };
  const cents = Math.round(Number(amountRaw) * 100);
  if (cents <= 0) return { error: "Refund amount must be greater than $0.00." };
  if (cents > booking.totalCents) {
    return { error: `Refund of ${formatUSD(cents)} cannot exceed the booking total of ${formatUSD(booking.totalCents)}.` };
  }
  if (reason.length < 3) return { error: "Give a reason of at least 3 characters (it is shown to the chef)." };
  if (reason.length > 80) return { error: "Keep the reason under 80 characters." };

  let next = { ...state, refunds: { ...state.refunds, [bookingId]: { amt: cents, reason, st: "requested" as const } } };
  next = appendHistory(next, bookingId, `Refund of ${formatUSD(cents)} requested — ${reason}`, state.role);
  await writeState(next);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** FR5: only the admin role may approve/decline. Enforced here, not just in the UI. */
export async function decideRefund(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const bookingId = String(form.get("bookingId") ?? "");
  const decision = String(form.get("decision") ?? "");
  const state = await readState();
  if (state.role !== "admin") return { error: "Blocked: only an admin can approve or decline refunds." };
  const refund = state.refunds[bookingId];
  if (!refund || refund.st !== "requested") return { error: "There is no pending refund request on this booking." };
  if (decision !== "approve" && decision !== "decline") return { error: "Unknown decision." };

  const st = decision === "approve" ? ("approved" as const) : ("declined" as const);
  let next = { ...state, refunds: { ...state.refunds, [bookingId]: { ...refund, st } } };
  next = appendHistory(next, bookingId, `Refund of ${formatUSD(refund.amt)} ${st} by admin`, "admin");
  if (st === "approved") next = appendHistory(next, bookingId, "Status changed to refunded; chef payout recalculated", "system");
  await writeState(next);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** FR6: admins and moderators can approve or flag a chef profile. */
export async function moderateChef(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const chefId = String(form.get("chefId") ?? "");
  const action = String(form.get("action") ?? "");
  const reason = String(form.get("reason") ?? "").trim();
  const chef = CHEFS.find((c) => c.id === chefId);
  if (!chef) return { error: "Chef not found." };
  const state = await readState();
  const current = state.chefs[chefId]?.st ?? chef.status;
  const actor = state.role;

  let next = state;
  if (action === "approve") {
    if (current === "approved") return { error: "This chef is already approved." };
    next = { ...state, chefs: { ...state.chefs, [chefId]: { st: "approved" } } };
    next = appendHistory(next, chefId, `Approved by ${actor}`, actor);
  } else if (action === "flag") {
    if (reason.length < 3) return { error: "Enter a reason before flagging this chef." };
    if (reason.length > 80) return { error: "Keep the flag reason under 80 characters." };
    next = { ...state, chefs: { ...state.chefs, [chefId]: { st: "flagged", note: reason } } };
    next = appendHistory(next, chefId, `Flagged by ${actor}: ${reason}`, actor);
  } else {
    return { error: "Unknown moderation action." };
  }
  await writeState(next);
  revalidatePath("/", "layout");
  return { ok: true };
}
