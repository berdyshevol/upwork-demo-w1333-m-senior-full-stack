import type { Metadata } from "next";
import "./globals.css";
import { readState } from "@/lib/store";
import { RoleSelect } from "@/components/role-select";
import { NavLink } from "@/components/nav-link";
import { resetDemo } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Marketplace Admin Panel — bookings, refunds, payouts, moderation",
  description: "Private-chef marketplace admin demo: booking lifecycle, role-gated refunds, chef moderation and server-computed payouts.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const state = await readState();
  return (
    <html lang="en">
      <body>
        <header className="bg-slate-900">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
            <div className="flex items-center gap-6">
              <span className="font-semibold text-white">ChefTable <span className="font-normal text-slate-400">Admin</span></span>
              <nav className="flex gap-1">
                <NavLink href="/">Bookings</NavLink>
                <NavLink href="/moderation">Moderation</NavLink>
                <NavLink href="/payouts">Payouts</NavLink>
              </nav>
            </div>
            <RoleSelect role={state.role} />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-6">{children}</main>
        <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 pb-8 text-xs text-slate-500">
          <span>
            Demo data: 8 seeded bookings and 4 chefs. Your actions are saved in a signed cookie in this browser for 7 days — other visitors see their own sandbox.
            Roles are a selector, not a login.
          </span>
          <form action={resetDemo}>
            <button className="underline hover:text-slate-800">Reset to seeded baseline</button>
          </form>
        </footer>
      </body>
    </html>
  );
}
