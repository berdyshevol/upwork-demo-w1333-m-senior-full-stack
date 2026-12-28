import type { HistoryItem } from "@/lib/domain";

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "UTC", month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
  }) + " UTC";
}

export function History({ items, testId }: { items: HistoryItem[]; testId: string }) {
  return (
    <ol data-testid={testId} className="space-y-2">
      {items.map((e, i) => (
        <li key={i} data-testid="history-entry" className="flex gap-3 text-sm">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${e.visitor ? "bg-indigo-500" : "bg-slate-300"}`} />
          <div>
            <div className="text-slate-800">
              {e.text}
              {e.visitor && <span className="ml-2 rounded bg-indigo-50 px-1.5 text-[10px] font-semibold uppercase text-indigo-600">your action</span>}
            </div>
            <div className="text-xs text-slate-500">
              <time dateTime={e.at}>{fmt(e.at)}</time> · {e.actor}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
