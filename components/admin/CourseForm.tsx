"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { refreshPublicContent } from "@/lib/refresh-content";
import { FileUpload } from "@/components/ui/file-upload";
import { Toast } from "@/components/ui/toast";
import { Notice } from "@/components/ui/Notice";
import { buttonStyles, fieldStyles, labelStyles } from "@/components/ui/button-styles";

type Course = { id?: string; title: string; slug: string; description: string; class_level: string; subject: string; published: boolean; featured: boolean; thumbnail_url: string };

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

export function CourseForm({ initialData }: { initialData?: Partial<Course> }) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<Course>>(initialData ?? { title: "", slug: "", description: "", class_level: "", subject: "", published: false, featured: false, thumbnail_url: "" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<Course>) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const payload = {
      title: form.title, slug: form.slug, description: form.description, class_level: form.class_level,
      subject: form.subject, published: form.published, featured: form.featured, thumbnail_url: form.thumbnail_url,
    };
    try {
      if (initialData?.id) {
        const { error } = await supabase.from("courses").update(payload).eq("id", initialData.id);
        if (error) throw error;
        setToast(true);
        setTimeout(() => setToast(false), 5100);
        await refreshPublicContent();
        router.refresh();
      } else {
        const { data, error } = await supabase.from("courses").insert(payload).select().single();
        if (error) throw error;
        await refreshPublicContent();
        router.push(`/admin/courses/${data.id}`);
      }
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || "Could not save the course.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-2xl bg-surface p-6 shadow-[var(--shadow-card)]">
      {toast && <Toast message="Course saved." />}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div><label htmlFor="c-title" className={labelStyles}>Title</label>
            <input id="c-title" required value={form.title ?? ""} onChange={(e) => set({ title: e.target.value, slug: initialData?.id ? form.slug : slugify(e.target.value) })} className={`${fieldStyles} mt-1.5`} /></div>
          <div><label htmlFor="c-slug" className={labelStyles}>URL slug</label>
            <input id="c-slug" required value={form.slug ?? ""} onChange={(e) => set({ slug: slugify(e.target.value) })} aria-describedby="c-slug-hint" className={`${fieldStyles} mt-1.5`} />
            <p id="c-slug-hint" className="mt-1 text-sm text-muted">breakingbooks.in/courses/{form.slug || "…"}. Changing it breaks old links.</p></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label htmlFor="c-class" className={labelStyles}>Class</label>
              <select id="c-class" value={form.class_level ?? ""} onChange={(e) => set({ class_level: e.target.value })} className={`${fieldStyles} mt-1.5`}>
                <option value="">Choose</option>{["9", "10", "11", "12"].map((c) => <option key={c} value={c}>Class {c}</option>)}
              </select></div>
            <div><label htmlFor="c-subject" className={labelStyles}>Subject code</label>
              <input id="c-subject" value={form.subject ?? ""} onChange={(e) => set({ subject: e.target.value })} placeholder="IT, AI, IP, CS" className={`${fieldStyles} mt-1.5`} /></div>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <p className={labelStyles}>Thumbnail</p>
            {form.thumbnail_url ? (
              <div className="relative mt-1.5 aspect-video overflow-hidden rounded-xl border border-line">
                <Image src={form.thumbnail_url} alt="" fill className="object-cover" />
                <button type="button" onClick={() => set({ thumbnail_url: "" })} className="absolute right-2 top-2 rounded-full bg-coral px-3 py-1.5 text-sm font-semibold text-white">Remove</button>
              </div>
            ) : (
              <FileUpload bucket="course-thumbnails" onUploadSuccess={(url) => set({ thumbnail_url: url })} className="mt-1.5" label="Upload a 16:9 thumbnail (saved as WebP)" />
            )}
          </div>
          <div><label htmlFor="c-desc" className={labelStyles}>Description</label>
            <textarea id="c-desc" rows={4} value={form.description ?? ""} onChange={(e) => set({ description: e.target.value })} className={`${fieldStyles} mt-1.5 resize-y`} /></div>
          <div className="flex flex-wrap gap-5">
            <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={Boolean(form.published)} onChange={(e) => set({ published: e.target.checked })} className="h-5 w-5 accent-[var(--brand)]" /> Published</label>
            <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => set({ featured: e.target.checked })} className="h-5 w-5 accent-[var(--brand)]" /> Featured on home</label>
          </div>
        </div>
      </div>
      <div className="flex justify-end border-t border-line pt-5">
        <button type="submit" disabled={saving} className={buttonStyles()}>
          {saving ? <><Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Saving...</> : initialData?.id ? "Save course" : "Create course"}
        </button>
      </div>
    </form>
  );
}
