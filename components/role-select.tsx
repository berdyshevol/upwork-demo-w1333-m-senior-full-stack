"use client";

import { useTransition } from "react";
import { setRole } from "@/app/actions";

export function RoleSelect({ role }: { role: "admin" | "moderator" }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="role" className="text-slate-300">Acting role</label>
      <select
        id="role"
        value={role}
        disabled={pending}
        onChange={(e) => {
          const v = e.target.value as "admin" | "moderator";
          start(() => setRole(v));
        }}
        className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-white"
      >
        <option value="admin">admin</option>
        <option value="moderator">moderator</option>
      </select>
      <span className="sr-only" data-testid="current-role">{role}</span>
    </div>
  );
}
