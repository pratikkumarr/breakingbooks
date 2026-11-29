"use server";

import { createClient } from "@/utils/supabase/server";
import { Resend } from "resend";
import { supportEmail } from "@/lib/site";

type ContactState = { success: boolean; error: string | null; notice?: string };

export async function submitContactForm(_previousState: ContactState, formData: FormData): Promise<ContactState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.email) {
    return { success: false, error: "You must be logged in to send a message." };
  }

  const rawName = formData.get("name");
  const rawMessage = formData.get("message");
  const name = typeof rawName === "string" ? rawName.trim() : "";
  const message = typeof rawMessage === "string" ? rawMessage.trim() : "";
  const email = user.email;

  if (!name || !message) {
    return { success: false, error: "Name and message are required." };
  }
  if (name.length > 120 || message.length > 5000) {
    return { success: false, error: "Enter a name of up to 120 characters and a message of up to 5,000 characters." };
  }

  // Insert into contact_messages table
  const { error: dbError } = await supabase
    .from("contact_messages")
    .insert({
      user_id: user.id,
      name,
      email: email,
      message,
    });

  if (dbError) {
    console.error("Error inserting contact message:", dbError);
    return { success: false, error: "Failed to save message." };
  }

  // Send email via Resend
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: resendError } = await resend.emails.send({
      from: "Breaking Books <contact@breakingbooks.in>",
      to: supportEmail,
      subject: "New Breaking Books contact message",
      text: `You have received a new message from ${name} (${email}):\n\n${message}`,
    });

    if (resendError) {
      console.error("Contact email notification failed:", resendError.name);
    } else {
      return { success: true, error: null };
    }
  } catch {
    console.error("Contact email notification could not be sent.");
  }

  return { success: true, error: null, notice: "Your message was saved, but the email notification could not be sent. If your request is urgent, email us directly." };
}
