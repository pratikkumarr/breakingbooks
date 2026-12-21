"use client";

import { useId, useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { toWebp } from "@/lib/to-webp";

interface FileUploadProps {
  bucket: string;
  onUploadSuccess: (url: string) => void;
  accept?: string;
  label?: string;
  className?: string;
}

/** Uploads a file to a Supabase Storage bucket and returns its public URL. */
export function FileUpload({ bucket, onUploadSuccess, accept = "image/*", label = "Choose a file to upload", className = "" }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setIsUploading(true);
    setError(null);
    const supabase = createClient();
    try {
      // Images are converted to WebP (and scaled down) before upload.
      const file = await toWebp(picked);
      const ext = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file, { contentType: file.type || undefined });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
      onUploadSuccess(publicUrl);
    } catch (err: unknown) {
      console.error("Upload error:", err);
      setError((err as { message?: string })?.message || "Error uploading file");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={className}>
      <label htmlFor={inputId} className="flex min-h-24 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line-strong bg-cream px-4 py-4 text-center hover:border-brand has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand">
        {isUploading ? <Loader2 className="mb-1 h-6 w-6 animate-spin text-brand" aria-hidden="true" /> : <UploadCloud className="mb-1 h-6 w-6 text-muted" aria-hidden="true" />}
        <span className="text-sm font-semibold">{isUploading ? "Uploading..." : label}</span>
        <input id={inputId} ref={inputRef} type="file" className="sr-only" accept={accept} onChange={handleChange} disabled={isUploading} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-coral">{error}</p>}
    </div>
  );
}
