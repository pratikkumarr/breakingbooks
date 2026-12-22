import { clearPublicContent } from "@/app/admin/content-actions";

/** Call after an admin edit is saved. If it fails, the edit is still saved and shows within 5 minutes. */
export async function refreshPublicContent() {
  try {
    await clearPublicContent();
  } catch (err) {
    console.error("Could not refresh public pages", err);
  }
}
