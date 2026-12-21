"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateUserRole } from "@/app/admin/users/actions";

export function RoleSelect({ userId, currentRole, disabled, name }: { userId: string; currentRole: string; disabled: boolean; name: string }) {
  const [pending, setPending] = useState(false);
  const router = useRouter();
  async function change(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    if (next === "admin" && !window.confirm(`Give admin access to ${name}?`)) { e.target.value = currentRole; return; }
    if (currentRole === "admin" && next !== "admin" && !window.confirm(`Remove admin access from ${name}?`)) { e.target.value = currentRole; return; }
    setPending(true);
    try {
      await updateUserRole(userId, next);
      router.refresh();
    } catch (err: unknown) {
      alert((err as { message?: string })?.message || "Failed to update role");
      e.target.value = currentRole;
    } finally {
      setPending(false);
    }
  }
  return (
    <select defaultValue={currentRole} disabled={disabled || pending} onChange={change} aria-label={`Role for ${name}`}
      className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm disabled:opacity-60">
      <option value="student">Student</option>
      <option value="admin">Admin</option>
    </select>
  );
}
