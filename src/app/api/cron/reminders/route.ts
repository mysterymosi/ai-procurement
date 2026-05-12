import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { sendDeadlineReminderEmail } from "@/lib/email";

/**
 * Schedule via Vercel Cron or external ping.
 * Headers: Authorization: Bearer CRON_SECRET
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createServiceClient();
  const now = new Date();
  const horizon = new Date();
  horizon.setDate(horizon.getDate() + 3);

  const { data: opps, error: oppErr } = await admin
    .from("opportunities")
    .select("id, title, deadline_at")
    .not("deadline_at", "is", null)
    .gte("deadline_at", now.toISOString())
    .lte("deadline_at", horizon.toISOString());

  if (oppErr) {
    console.error("[cron] opportunities", oppErr.message);
    return NextResponse.json({ error: oppErr.message }, { status: 500 });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const notified = new Set<string>();
  let attempted = 0;

  for (const opp of opps ?? []) {
    const { data: saves } = await admin
      .from("saved_opportunities")
      .select("user_id")
      .eq("opportunity_id", opp.id);

    for (const row of saves ?? []) {
      const dedupe = `${row.user_id}:${opp.id}`;
      if (notified.has(dedupe)) continue;

      const { data: authData, error: userErr } =
        await admin.auth.admin.getUserById(row.user_id);
      if (userErr || !authData.user.email) continue;

      await sendDeadlineReminderEmail({
        to: authData.user.email,
        opportunityTitle: opp.title ?? "Opportunity",
        deadlineAt: opp.deadline_at ?? null,
        link: `${site}/opportunities/${opp.id}`,
      });

      notified.add(dedupe);
      attempted += 1;
    }
  }

  console.info("[cron] reminders", {
    opportunitiesInWindow: opps?.length ?? 0,
    emailsAttempted: attempted,
  });

  return NextResponse.json({
    ok: true,
    opportunitiesInWindow: opps?.length ?? 0,
    emailsAttempted: attempted,
  });
}
