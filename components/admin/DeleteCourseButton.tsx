"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";

export function DeleteCourseButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (!window.confirm(`Delete "${title}"? This also deletes all its units, notes and quiz questions. This cannot be undone.`)) return;
    setBusy(true);
    const { error } = await createClient().from("courses").delete().eq("id", id);
    if (error) { console.error(error); alert("Failed to delete course"); } else { await refreshPublicContent(); router.refresh(); }
    setBusy(false);
  }
  return (
    <button type="button" onClick={remove} disabled={busy} aria-label={`Delete ${title}`} title="Delete course"
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-coral-soft hover:text-coral disabled:opacity-50">
      <Trash2 size={18} aria-hidden="true" />
    </button>
  );
}
