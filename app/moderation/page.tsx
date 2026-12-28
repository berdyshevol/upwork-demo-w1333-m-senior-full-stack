import { readState } from "@/lib/store";
import { effectiveChefs } from "@/lib/domain";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { History } from "@/components/history";
import { ChefActions } from "@/components/chef-actions";

export const dynamic = "force-dynamic";

const ORDER = { flagged: 0, pending: 1, approved: 2 } as const;

export default async function Moderation() {
  const state = await readState();
  const chefs = effectiveChefs(state).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const open = chefs.filter((c) => c.status !== "approved").length;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Chef moderation queue</h1>
        <p className="text-sm text-slate-600">
          {open} profile{open === 1 ? "" : "s"} need review. Admins and moderators can approve or flag; every action is timestamped on the chef&apos;s record.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {chefs.map((c) => (
          <Card key={c.id} data-testid={`chef-card-${c.id}`}>
            <CardHeader className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-slate-500">{c.cuisine} · {c.city}</div>
              </div>
              <Badge tone={c.status} data-testid="chef-status">{c.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {c.note && c.status !== "approved" && <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">{c.note}</p>}
              <ChefActions chefId={c.id} status={c.status} />
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">History</div>
                <History items={c.history} testId="chef-history" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
