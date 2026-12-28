import Link from "next/link";
import { notFound } from "next/navigation";
import { readState } from "@/lib/store";
import { findBooking, payoutSplit } from "@/lib/domain";
import { PLATFORM_FEE_RATE, formatUSD } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead } from "@/components/ui/table";
import { History } from "@/components/history";
import { RefundDecision, RefundRequestForm } from "@/components/refund-forms";

export const dynamic = "force-dynamic";

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await readState();
  const b = findBooking(id, state);
  if (!b) notFound();
  const split = b.status === "cancelled" ? { fee: 0, chef: 0 } : payoutSplit(b.totalCents, b.refundedCents);

  return (
    <div className="space-y-5">
      <Link href="/" className="text-sm text-indigo-700 hover:underline">← All bookings</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold">Booking {b.id}</h1>
        <Badge tone={b.status} data-testid="booking-status">{b.status}</Badge>
      </div>
      <p className="text-sm text-slate-600">
        {b.chefName} for {b.customer} · event {b.date}
      </p>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Line items</CardTitle></CardHeader>
            <Table>
              <THead><tr><TH>Item</TH><TH className="text-right">Qty</TH><TH className="text-right">Unit</TH><TH className="text-right">Subtotal</TH></tr></THead>
              <TBody>
                {b.items.map((i) => (
                  <tr key={i.label}>
                    <TD>{i.label}</TD>
                    <TD className="text-right tabular-nums">{i.qty}</TD>
                    <TD className="text-right tabular-nums">{formatUSD(i.unitCents)}</TD>
                    <TD className="text-right tabular-nums">{formatUSD(i.qty * i.unitCents)}</TD>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <TD colSpan={3}>Booking total</TD>
                  <TD className="text-right tabular-nums" data-testid="booking-total">{formatUSD(b.totalCents)}</TD>
                </tr>
              </TBody>
            </Table>
          </Card>

          <Card data-testid="refund-panel">
            <CardHeader><CardTitle>Refund</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {b.refund && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span>Visitor refund request: <strong>{formatUSD(b.refund.amt)}</strong> — “{b.refund.reason}”</span>
                  <Badge tone={b.refund.st} data-testid="refund-status">{b.refund.st}</Badge>
                </div>
              )}
              {b.refund?.st === "requested" && <RefundDecision bookingId={b.id} isAdmin={state.role === "admin"} />}
              {b.refundable ? (
                <RefundRequestForm bookingId={b.id} maxDollars={(b.totalCents / 100).toFixed(2)} />
              ) : (
                b.refund?.st !== "requested" && <p className="text-sm text-slate-600">{b.notRefundableReason}</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle>Payout split</CardTitle></CardHeader>
            <CardContent className="space-y-1.5 text-sm">
              <Row label="Booking total" value={formatUSD(b.totalCents)} />
              <Row label="Refunded" value={`− ${formatUSD(b.refundedCents)}`} />
              <Row label={`Platform fee (${PLATFORM_FEE_RATE * 100}%)`} value={`− ${formatUSD(split.fee)}`} />
              <div className="border-t border-slate-100 pt-1.5"><Row label={<strong>Chef payout</strong>} value={<strong data-testid="chef-payout">{formatUSD(split.chef)}</strong>} /></div>
              {b.status === "cancelled" && <p className="text-xs text-slate-500">Cancelled before capture — nothing is paid out.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Action history</CardTitle></CardHeader>
            <CardContent><History items={b.history} testId="history" /></CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return <div className="flex justify-between"><span className="text-slate-600">{label}</span><span className="tabular-nums">{value}</span></div>;
}
