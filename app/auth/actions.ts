"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const getOrigin = () => {
  let url = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_VERCEL_URL ?? 'http://localhost:3000';
  url = url.startsWith('http') ? url : `https://${url}`;
  return url.trim().replace(/\/+$/, '');
};

/** Only same-site paths like "/books/x/buy" are allowed as a return address after login. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const next = safeNext(formData.get("next"));

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const back = next ? `&next=${encodeURIComponent(next)}` : "";
    return redirect(`/login?message=Could not authenticate user${back}`);
  }

  revalidatePath("/", "layout");
  if (next) redirect(`${next}${next.includes("?") ? "&" : "?"}login=success`);
  redirect("/?login=success");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;
  const classLevel = formData.get("classLevel") as string;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        class_level: classLevel,
      },
      emailRedirectTo: `${getOrigin()}/auth/confirm`,
    },
  });

  if (error) {
    return redirect(`/signup?message=${encodeURIComponent(error.message)}`);
  }

  if (data?.user && data.user.identities && data.user.identities.length === 0) {
    return redirect(`/signup?error=already_registered`);
  }

  return redirect(`/signup?success=verification_sent`);
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;

  const { data: userExists } = await supabase.rpc('check_user_exists', { lookup_email: email });

  if (!userExists) {
    return redirect("/forgot-password?error=user_not_registered");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getOrigin()}/auth/update-password`,
  });

  if (error) {
    return redirect("/forgot-password?message=Could not reset password");
  }

  return redirect("/forgot-password?message=Check your email for the reset link");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function signInWithGoogle() {
  const supabase = await createClient();

  const { data } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${getOrigin()}/auth/callback`,
    },
  });

  if (data.url) {
    redirect(data.url);
  }
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();

  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (password !== confirmPassword) {
    return redirect("/auth/update-password?error=Passwords do not match");
  }

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return redirect(`/auth/update-password?error=${encodeURIComponent(error.message)}`);
  }

  return redirect("/login?message=Password updated successfully. You can now log in.");
}
