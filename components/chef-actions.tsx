"use client";

import { useActionState } from "react";
import { moderateChef, type ActionResult } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function ChefActions({ chefId, status }: { chefId: string; status: string }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(moderateChef, {});
  return (
    <form action={action} className="space-y-2" noValidate>
      <input type="hidden" name="chefId" value={chefId} />
      <div className="flex flex-col gap-1">
        <label htmlFor={`reason-${chefId}`} className="text-xs font-medium text-slate-600">Flag reason</label>
        <input id={`reason-${chefId}`} name="reason" maxLength={80} placeholder="Required to flag, e.g. certificate expired"
          className="h-8 rounded-md border border-slate-300 px-2 text-sm" />
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="success" name="action" value="approve" disabled={pending || status === "approved"}>Approve chef</Button>
        <Button size="sm" variant="destructive" name="action" value="flag" disabled={pending}>Flag chef</Button>
      </div>
      {state.error && <p role="alert" className="text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
