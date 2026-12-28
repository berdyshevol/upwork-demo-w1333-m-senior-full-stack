import { readState } from "@/lib/store";
import { payoutSummary } from "@/lib/domain";
import { PLATFORM_FEE_RATE, formatUSD } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead } from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function Payouts() {
  const state = await readState();
  const rows = payoutSummary(state);
  const sum = (k: "grossCents" | "refundsCents" | "feeCents" | "netCents") => rows.reduce((s, r) => s + r[k], 0);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Payouts summary</h1>
        <p className="text-sm text-slate-600">
          Computed on the server from booking data and approved refunds. Platform fee is {PLATFORM_FEE_RATE * 100}% of gross after refunds; cancelled bookings are excluded.
          Simulated only — no Stripe Connect transfer is made.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([["Gross", "grossCents"], ["Refunds", "refundsCents"], ["Platform fee", "feeCents"], ["Net payable", "netCents"]] as const).map(([l, k]) => (
          <Card key={k}><CardContent className="py-3"><div className="text-xs text-slate-500">{l}</div><div className="text-lg font-semibold tabular-nums">{formatUSD(sum(k))}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <Table>
          <THead>
            <tr><TH>Chef</TH><TH className="text-right">Bookings</TH><TH className="text-right">Gross</TH><TH className="text-right">Refunds</TH><TH className="text-right">Platform fee</TH><TH className="text-right">Net payable</TH></tr>
          </THead>
          <TBody>
            {rows.map((r) => (
              <tr key={r.chefId} data-testid={`payout-row-${r.chefId}`}>
                <TD className="font-medium">{r.chefName}</TD>
                <TD className="text-right tabular-nums">{r.bookings}</TD>
                <TD className="text-right tabular-nums" data-testid="payout-gross">{formatUSD(r.grossCents)}</TD>
                <TD className="text-right tabular-nums" data-testid="payout-refunds">{formatUSD(r.refundsCents)}</TD>
                <TD className="text-right tabular-nums" data-testid="payout-fee">{formatUSD(r.feeCents)}</TD>
                <TD className="text-right tabular-nums font-semibold" data-testid="payout-net">{formatUSD(r.netCents)}</TD>
              </tr>
            ))}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
