/** Cache tag shared by all public course content. Cleared by refreshPublicContent() after admin edits. */
export const CONTENT_TAG = "public-content";
/** Safety net in seconds, for edits made outside the admin panel (e.g. in the Supabase dashboard). */
export const CONTENT_TTL = 300;
