"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

const STATUSES = ["all", "pending", "confirmed", "completed", "refunded", "cancelled"];

export function BookingFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [pending, start] = useTransition();
  const status = params.get("status") ?? "all";

  function update(next: { status?: string; q?: string }) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all") sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  useEffect(() => {
    const current = params.get("q") ?? "";
    if (q === current) return;
    const t = setTimeout(() => update({ q }), 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="status" className="text-xs font-medium text-slate-600">Status</label>
        <select
          id="status"
          value={status}
          onChange={(e) => update({ status: e.target.value })}
          className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="q" className="text-xs font-medium text-slate-600">Search customer or chef</label>
        <input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. Priya or Marco"
          className="h-9 w-64 rounded-md border border-slate-300 bg-white px-3 text-sm"
        />
      </div>
      {pending && <span className="pb-2 text-xs text-slate-500">Updating…</span>}
    </div>
  );
}
