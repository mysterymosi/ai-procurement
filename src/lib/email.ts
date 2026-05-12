import { Resend } from "resend";

export async function sendWelcomeEmail(to: string) {
  void to;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) {
    console.warn(
      "[email] RESEND_API_KEY or RESEND_FROM_EMAIL not set; skip welcome",
    );
    return { skipped: true as const };
  }

  const resend = new Resend(key);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await resend.emails.send({
    from,
    to: "odeymosi@gmail.com", // change to to
    subject: "Welcome to AI Procurement",
    text: `Thanks for signing up. Explore opportunities and draft bids at ${site}/opportunities.`,
  });

  if (error) {
    console.error("[email] welcome send failed", error);
    return { error: error.message };
  }

  return { id: data?.id };
}

export async function sendDeadlineReminderEmail(opts: {
  to: string;
  opportunityTitle: string;
  deadlineAt: string | null;
  link: string;
}) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) {
    return { skipped: true as const };
  }

  const resend = new Resend(key);
  const when = opts.deadlineAt ?? "soon";

  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: `Reminder: deadline approaching — ${opts.opportunityTitle.slice(0, 80)}`,
    text: `"${opts.opportunityTitle}" deadline: ${when}. View: ${opts.link}`,
  });

  if (error) {
    console.error("[email] reminder failed", error);
    return { error: error.message };
  }

  return { ok: true as const };
}
