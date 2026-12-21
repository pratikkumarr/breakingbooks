/**
 * Converts course thumbnails stored in Supabase (bucket "course-thumbnails") to WebP.
 *
 *   node --env-file=.env.local scripts/convert-thumbnails-to-webp.mjs          # dry run (read-only)
 *   node --env-file=.env.local scripts/convert-thumbnails-to-webp.mjs --apply  # upload + update
 *
 * --apply uploads a WebP copy (max 1280px wide) next to each PNG/JPG and updates
 * courses.thumbnail_url to point at it. Original files are NOT deleted, so the
 * change can be undone by restoring the old URL (printed below).
 * Needs SUPABASE_SERVICE_ROLE_KEY (server-only) for --apply.
 */
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const BUCKET = "course-thumbnails";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = APPLY ? process.env.SUPABASE_SERVICE_ROLE_KEY : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error("Missing Supabase env vars");
const supabase = createClient(url, key, { auth: { persistSession: false } });

let query = supabase.from("courses").select("id, slug, thumbnail_url");
if (!APPLY) query = query.eq("published", true);
const { data: courses, error } = await query;
if (error) throw error;

let before = 0, after = 0;
for (const c of courses) {
  const src = c.thumbnail_url ?? "";
  if (!src || /\.webp(\?|$)/i.test(src)) { console.log(`skip  ${c.slug} (${src ? "already WebP" : "no thumbnail"})`); continue; }
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  if (!src.includes(marker)) { console.log(`skip  ${c.slug} (not in ${BUCKET})`); continue; }
  const res = await fetch(src);
  if (!res.ok) { console.log(`fail  ${c.slug}: download ${res.status}`); continue; }
  const input = Buffer.from(await res.arrayBuffer());
  const output = await sharp(input).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  before += input.length; after += output.length;
  const oldName = decodeURIComponent(src.split(marker)[1].split("?")[0]);
  const newName = oldName.replace(/\.[^.]+$/, "") + ".webp";
  console.log(`${APPLY ? "apply" : "plan "} ${c.slug}: ${(input.length / 1e6).toFixed(2)} MB -> ${(output.length / 1e3).toFixed(0)} KB  (${oldName} -> ${newName})`);
  if (!APPLY) continue;
  const up = await supabase.storage.from(BUCKET).upload(newName, output, { contentType: "image/webp", upsert: true });
  if (up.error) { console.log(`fail  ${c.slug}: upload ${up.error.message}`); continue; }
  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(newName);
  const upd = await supabase.from("courses").update({ thumbnail_url: publicUrl }).eq("id", c.id);
  if (upd.error) console.log(`fail  ${c.slug}: update ${upd.error.message}`);
  else console.log(`      old URL kept for undo: ${src}`);
}
console.log(`total: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(2)} MB${APPLY ? "" : "  (dry run, nothing changed)"}`);
