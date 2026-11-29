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
