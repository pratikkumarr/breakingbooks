import { parseHttpsUrl } from "@/lib/lesson-resources";

/** Returns the YouTube video id and canonical URL, or null when there is no valid video. */
export function getYouTubeVideo(raw: string | null | undefined) {
  if (!raw?.trim()) return null;
  const url = parseHttpsUrl(raw.trim());
  if (!url) return null;
  const [, format, pathId] = url.pathname.split("/");
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = format;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (format === "watch") id = url.searchParams.get("v");
    if (["embed", "v", "shorts", "live"].includes(format)) id = pathId;
  }
  return id && /^[\w-]{11}$/.test(id) ? { id, url: url.href } : null;
}
