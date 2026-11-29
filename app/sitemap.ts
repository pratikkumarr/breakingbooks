import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const publicPages = ["", "/courses", "/about", "/contact", "/privacy", "/terms", "/disclaimer", "/privacy-settings"];
  const { data: courses, error } = await supabase
    .from("courses")
    .select("slug, lessons!inner(id)")
    .eq("published", true);

  if (error) console.error("Could not load published courses for the sitemap:", error.code);

  return [
    ...publicPages.map((path) => ({ url: siteUrl + (path || "/") })),
    ...(courses ?? []).map(({ slug }) => ({ url: siteUrl + "/courses/" + encodeURIComponent(slug) })),
  ];
}
