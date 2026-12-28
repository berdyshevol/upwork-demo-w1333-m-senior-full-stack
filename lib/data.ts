// Read-only seed data. Ships with the demo; never mutated at runtime.
export type BookingStatus = "pending" | "confirmed" | "completed" | "refunded" | "cancelled";
export type ChefStatus = "pending" | "flagged" | "approved";

export const PLATFORM_FEE_RATE = 0.15;

export interface LineItem {
  label: string;
  qty: number;
  unitCents: number;
}

export interface SeedHistory {
  at: string;
  text: string;
  actor: string;
}

export interface Booking {
  id: string;
  chefId: string;
  customer: string;
  date: string; // event date (YYYY-MM-DD)
  status: BookingStatus;
  items: LineItem[];
  seededRefundCents?: number;
  history: SeedHistory[];
}

export interface Chef {
  id: string;
  name: string;
  cuisine: string;
  city: string;
  status: ChefStatus;
  note?: string;
  history: SeedHistory[];
}

export const CHEFS: Chef[] = [
  {
    id: "chef-marco",
    name: "Marco Bellini",
    cuisine: "Northern Italian",
    city: "Austin, TX",
    status: "approved",
    history: [
      { at: "2025-11-02T15:10:00.000Z", text: "Profile submitted for verification", actor: "chef" },
      { at: "2025-11-04T09:22:00.000Z", text: "ServSafe certificate verified — approved", actor: "admin" },
    ],
  },
  {
    id: "chef-aiko",
    name: "Aiko Tanaka",
    cuisine: "Omakase & Kaiseki",
    city: "Denver, CO",
    status: "approved",
    history: [
      { at: "2025-10-18T12:00:00.000Z", text: "Profile submitted for verification", actor: "chef" },
      { at: "2025-10-20T16:45:00.000Z", text: "ID and insurance verified — approved", actor: "admin" },
    ],
  },
  {
    id: "chef-lena",
    name: "Lena Fischer",
    cuisine: "Plant-based tasting menus",
    city: "Portland, OR",
    status: "flagged",
    note: "Food-handler certificate expired 2025-12-01; renewal uploaded, awaiting review",
    history: [
      { at: "2025-09-30T10:05:00.000Z", text: "Profile submitted for verification", actor: "chef" },
      { at: "2025-10-02T11:30:00.000Z", text: "Approved", actor: "admin" },
      { at: "2025-12-02T08:15:00.000Z", text: "Flagged: food-handler certificate expired", actor: "system" },
      { at: "2025-12-20T19:40:00.000Z", text: "Renewed certificate uploaded", actor: "chef" },
    ],
  },
  {
    id: "chef-sofia",
    name: "Sofia Moreno",
    cuisine: "Coastal Mexican",
    city: "San Diego, CA",
    status: "pending",
    note: "New applicant — portfolio and insurance submitted",
    history: [{ at: "2025-12-22T14:02:00.000Z", text: "Profile submitted for verification", actor: "chef" }],
  },
];

const h = (at: string, text: string, actor = "system"): SeedHistory => ({ at, text, actor });

export const BOOKINGS: Booking[] = [
  {
    id: "B-1001", chefId: "chef-marco", customer: "Priya Shah", date: "2026-01-10", status: "pending",
    items: [
      { label: "Fresh pasta workshop (per guest)", qty: 2, unitCents: 4500 },
      { label: "Tiramisu course", qty: 1, unitCents: 3000 },
    ],
    history: [h("2025-12-21T18:04:00.000Z", "Booking created — awaiting chef confirmation", "customer")],
  },
  {
    id: "B-1002", chefId: "chef-aiko", customer: "Daniel Ruiz", date: "2026-01-14", status: "confirmed",
    items: [{ label: "8-course omakase (per guest)", qty: 2, unitCents: 12000 }],
    history: [
      h("2025-12-15T10:30:00.000Z", "Booking created", "customer"),
      h("2025-12-15T13:12:00.000Z", "Confirmed by chef", "chef"),
    ],
  },
  {
    id: "B-1003", chefId: "chef-marco", customer: "Hannah Okafor", date: "2025-12-12", status: "completed",
    items: [
      { label: "Family-style Sunday dinner (per guest)", qty: 4, unitCents: 3500 },
      { label: "Ingredient surcharge — white truffle", qty: 1, unitCents: 4000 },
    ],
    history: [
      h("2025-11-28T09:00:00.000Z", "Booking created", "customer"),
      h("2025-11-28T12:40:00.000Z", "Confirmed by chef", "chef"),
      h("2025-12-12T23:10:00.000Z", "Marked completed", "system"),
    ],
  },
  {
    id: "B-1004", chefId: "chef-lena", customer: "Omar Haddad", date: "2025-12-05", status: "completed",
    items: [
      { label: "Plant-based tasting menu (per guest)", qty: 4, unitCents: 7000 },
      { label: "Natural wine pairing", qty: 1, unitCents: 4000 },
    ],
    history: [
      h("2025-11-20T16:00:00.000Z", "Booking created", "customer"),
      h("2025-11-21T08:30:00.000Z", "Confirmed by chef", "chef"),
      h("2025-12-05T22:45:00.000Z", "Marked completed", "system"),
    ],
  },
  {
    id: "B-1005", chefId: "chef-sofia", customer: "Grace Lee", date: "2026-01-03", status: "cancelled",
    items: [{ label: "Taco & ceviche party (per guest)", qty: 6, unitCents: 2500 }],
    history: [
      h("2025-12-18T11:00:00.000Z", "Booking created", "customer"),
      h("2025-12-19T09:15:00.000Z", "Cancelled by customer before confirmation — no charge captured", "customer"),
    ],
  },
  {
    id: "B-1006", chefId: "chef-aiko", customer: "Priya Shah", date: "2025-12-08", status: "refunded",
    items: [{ label: "Sushi-making class (per guest)", qty: 1, unitCents: 9500 }],
    seededRefundCents: 9500,
    history: [
      h("2025-11-25T14:20:00.000Z", "Booking created", "customer"),
      h("2025-11-25T17:00:00.000Z", "Confirmed by chef", "chef"),
      h("2025-12-07T10:05:00.000Z", "Refund of $95.00 requested — chef illness, session cancelled", "admin"),
      h("2025-12-07T10:20:00.000Z", "Refund of $95.00 approved by admin", "admin"),
    ],
  },
  {
    id: "B-1007", chefId: "chef-lena", customer: "Ethan Brooks", date: "2026-01-18", status: "pending",
    items: [
      { label: "Brunch tasting (per guest)", qty: 3, unitCents: 6000 },
      { label: "Cold-pressed juice flight", qty: 1, unitCents: 3000 },
    ],
    history: [h("2025-12-23T20:30:00.000Z", "Booking created — awaiting chef confirmation", "customer")],
  },
  {
    id: "B-1008", chefId: "chef-sofia", customer: "Daniel Ruiz", date: "2026-01-21", status: "confirmed",
    items: [
      { label: "Baja seafood dinner (per guest)", qty: 3, unitCents: 5000 },
      { label: "Churro dessert bar", qty: 1, unitCents: 2500 },
    ],
    history: [
      h("2025-12-20T12:00:00.000Z", "Booking created", "customer"),
      h("2025-12-20T15:30:00.000Z", "Confirmed by chef", "chef"),
    ],
  },
];

export function totalCents(b: Booking): number {
  return b.items.reduce((s, i) => s + i.qty * i.unitCents, 0);
}

export function chefById(id: string): Chef | undefined {
  return CHEFS.find((c) => c.id === id);
}

export function formatUSD(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}
