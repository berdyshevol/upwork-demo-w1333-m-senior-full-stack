import * as React from "react";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  requested: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  refunded: "bg-violet-100 text-violet-800 border-violet-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  declined: "bg-slate-100 text-slate-600 border-slate-200",
  flagged: "bg-red-100 text-red-800 border-red-200",
};

export function Badge({ tone, className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
        tones[tone ?? ""] ?? "bg-slate-100 text-slate-700 border-slate-200",
        className,
      )}
      {...props}
    />
  );
}
