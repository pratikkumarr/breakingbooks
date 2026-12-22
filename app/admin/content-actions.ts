"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { CONTENT_TAG } from "@/lib/content-tag";

/** Clears the shared cache of public course content. Admins only. */
export async function clearPublicContent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role === "admin") revalidateTag(CONTENT_TAG);
}
