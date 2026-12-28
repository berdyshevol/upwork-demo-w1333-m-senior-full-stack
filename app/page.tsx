import Link from "next/link";
import { Suspense } from "react";
import { readState } from "@/lib/store";
import { allBookings, filterBookings } from "@/lib/domain";
import { formatUSD } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead } from "@/components/ui/table";
import { BookingFilters } from "@/components/booking-filters";

export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const state = await readState();
  const all = allBookings(state);
  const rows = filterBookings(all, status, q);
  const counts = all.reduce<Record<string, number>>((m, b) => ((m[b.status] = (m[b.status] ?? 0) + 1), m), {});
  const openRefunds = all.filter((b) => b.refund?.st === "requested").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Bookings</h1>
        <p className="text-sm text-slate-600">Every private-chef booking on the marketplace. Open one to see its line items, payout split, refunds and audit trail.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {["pending", "confirmed", "completed", "refunded", "cancelled"].map((s) => (
          <Card key={s}><CardContent className="py-3"><div className="text-xs capitalize text-slate-500">{s}</div><div className="text-lg font-semibold">{counts[s] ?? 0}</div></CardContent></Card>
        ))}
        <Card><CardContent className="py-3"><div className="text-xs text-slate-500">Refunds awaiting admin</div><div className="text-lg font-semibold">{openRefunds}</div></CardContent></Card>
      </div>
      <Card>
        <CardContent>
          <Suspense><BookingFilters /></Suspense>
        </CardContent>
        <Table>
          <THead>
            <tr><TH>Booking</TH><TH>Status</TH><TH>Chef</TH><TH>Customer</TH><TH>Event date</TH><TH className="text-right">Amount</TH></tr>
          </THead>
          <TBody>
            {rows.map((b) => (
              <tr key={b.id} data-testid="booking-row" className="hover:bg-slate-50">
                <TD><Link href={`/bookings/${b.id}`} className="font-medium text-indigo-700 hover:underline">{b.id}</Link></TD>
                <TD>
                  <Badge tone={b.status} data-testid="booking-status">{b.status}</Badge>
                  {b.refund?.st === "requested" && <Badge tone="requested" className="ml-1">refund requested</Badge>}
                </TD>
                <TD>{b.chefName}</TD>
                <TD>{b.customer}</TD>
                <TD className="tabular-nums">{b.date}</TD>
                <TD className="text-right tabular-nums">{formatUSD(b.totalCents)}</TD>
              </tr>
            ))}
          </TBody>
        </Table>
        {rows.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-500">No bookings match these filters. Try another status or clear the search.</p>}
      </Card>
    </div>
  );
}
