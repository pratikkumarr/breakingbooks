export function parseHttpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function isLessonStorageUrl(url: URL) {
  const supabase = parseHttpsUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  const path = "/storage/v1/object/public/lesson-notes/";
  if (!supabase || url.origin !== supabase.origin || !url.pathname.startsWith(path) || url.search || url.hash) return false;

  try {
    const object = decodeURIComponent(url.pathname.slice(path.length));
    return object.toLowerCase().endsWith(".pdf") &&
      !/[\\\u0000-\u001f]/.test(object) &&
      !object.split("/").some((part) => part === "" || part === "." || part === "..");
  } catch {
    return false;
  }
}

export type LessonResource = { url: URL; label: string };

/**
 * The lessons.pdf_url column stores either a JSON array ([{"url":"…","label":"…"}]),
 * a single legacy URL, or nothing.
 */
export function parseResources(raw: string | null | undefined): LessonResource[] {
  const trimmed = raw?.trim();
  if (!trimmed) return [];
  let resources: unknown = [{ url: trimmed, label: "" }];
  if (trimmed.startsWith("[")) {
    try {
      resources = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(resources)) return [];
  return resources.flatMap((r) => {
    if (typeof r?.url !== "string") return [];
    const url = parseHttpsUrl(r.url);
    const label = typeof r.label === "string" ? r.label.trim() : "";
    return url ? [{ url, label }] : [];
  });
}

/** Same-origin download link through /api/pdf-download (keeps a readable file name). */
export function resourceHref(resource: LessonResource, fallbackName: string) {
  const canDownload = isLessonStorageUrl(resource.url);
  const href = canDownload
    ? `/api/pdf-download?url=${encodeURIComponent(resource.url.href)}&filename=${encodeURIComponent(resource.label || fallbackName)}`
    : resource.url.href;
  return { href, canDownload };
}
