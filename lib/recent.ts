/** Browser-only "continue where you left off" memory (no account needed). */
export type RecentLesson = { href: string; title: string; course: string; at: number };
const KEY = "bb:recent-lessons:v1";

export function readRecent(): RecentLesson[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as RecentLesson[]) : [];
    return Array.isArray(list) ? list.filter((r) => typeof r?.href === "string" && r.href.startsWith("/courses/")) : [];
  } catch {
    return [];
  }
}

export function rememberLesson(entry: Omit<RecentLesson, "at">) {
  try {
    const list = readRecent().filter((r) => r.href !== entry.href);
    list.unshift({ ...entry, at: Date.now() });
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    // storage blocked — nothing to do
  }
}
