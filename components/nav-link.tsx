"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const active = href === "/" ? path === "/" || path.startsWith("/bookings") : path.startsWith(href);
  return (
    <Link href={href} className={`rounded-md px-3 py-1.5 text-sm ${active ? "bg-slate-700 text-white" : "text-slate-300 hover:text-white"}`}>
      {children}
    </Link>
  );
}
