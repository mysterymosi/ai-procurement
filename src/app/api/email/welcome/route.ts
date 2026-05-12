import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/email";

/** Single-send welcome after Supabase session exists (call from client once post-login/signup). */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("welcome_sent_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.welcome_sent_at) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const emailResult = await sendWelcomeEmail(user.email);
  if ("error" in emailResult && emailResult.error) {
    return NextResponse.json({ error: emailResult.error }, { status: 502 });
  }

  await supabase
    .from("profiles")
    .update({ welcome_sent_at: new Date().toISOString() })
    .eq("id", user.id);

  return NextResponse.json({ ok: true });
}
