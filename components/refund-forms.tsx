"use client";

import { useActionState } from "react";
import { decideRefund, requestRefund, type ActionResult } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function RefundRequestForm({ bookingId, maxDollars }: { bookingId: string; maxDollars: string }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(requestRefund, {});
  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
        <div className="flex flex-col gap-1">
          <label htmlFor="amount" className="text-xs font-medium text-slate-600">Refund amount</label>
          <div className="relative">
            <span className="absolute left-2.5 top-2 text-sm text-slate-400">$</span>
            <input id="amount" name="amount" inputMode="decimal" placeholder={maxDollars}
              className="h-9 w-full rounded-md border border-slate-300 pl-6 pr-2 text-sm" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="reason" className="text-xs font-medium text-slate-600">Reason</label>
          <input id="reason" name="reason" maxLength={80} placeholder="e.g. late arrival"
            className="h-9 rounded-md border border-slate-300 px-3 text-sm" />
        </div>
      </div>
      {state.error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Request refund"}</Button>
        <span className="text-xs text-slate-500">Max ${maxDollars}. Validated on the server; an admin must approve.</span>
      </div>
    </form>
  );
}

export function RefundDecision({ bookingId, isAdmin }: { bookingId: string; isAdmin: boolean }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(decideRefund, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex gap-2">
        <Button type="submit" name="decision" value="approve" variant="success" disabled={!isAdmin || pending}>Approve refund</Button>
        <Button type="submit" name="decision" value="decline" variant="outline" disabled={!isAdmin || pending}>Decline refund</Button>
      </div>
      {!isAdmin && (
        <p className="text-xs text-amber-700">Read-only: Moderators can view refunds but only an admin can approve or decline. Switch the role selector to admin.</p>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
