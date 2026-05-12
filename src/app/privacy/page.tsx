export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-sm leading-relaxed">
      <h1 className="text-2xl font-semibold tracking-tight">Privacy</h1>
      <p className="text-muted-foreground">
        This MVP stores account details and generated drafts in Supabase (Postgres)
        with row-level security so each authenticated user only reads their own
        rows. OpenAI processes bid prompts on OpenAI&apos;s infrastructure —
        review{" "}
        <a
          href="https://openai.com/policies"
          className="underline underline-offset-2"
          target="_blank"
          rel="noreferrer"
        >
          OpenAI policies
        </a>{" "}
        for retention and subprocessors.
      </p>
      <p className="text-muted-foreground">
        Welcome and reminder emails send through Resend when API keys are
        configured; disable by leaving{" "}
        <code className="text-foreground">RESEND_API_KEY</code> unset.
      </p>
      <p className="text-muted-foreground">
        For GDPR-style requests (access or deletion), email your operator —
        product hooks can be upgraded to self-serve export/delete in a later phase.
      </p>
    </div>
  );
}
