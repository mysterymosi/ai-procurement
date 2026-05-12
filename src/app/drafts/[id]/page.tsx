import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  FileText,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { BidWorkbench } from "@/components/bid-workbench";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

function formatDateTime(value: string | null) {
  if (!value) return "Not specified";

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Not specified";

  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DraftEditorPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/drafts/${id}`);
  }

  const { data: draft } = await supabase
    .from("bid_drafts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!draft) {
    notFound();
  }

  const inputs = (draft.inputs_json ?? {}) as Record<string, string | undefined>;

  const oppId = draft.opportunity_id ?? "";

  const { data: opportunity } = oppId
    ? await supabase
        .from("opportunities")
        .select("id, title")
        .eq("id", oppId)
        .maybeSingle()
    : { data: null };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "min-h-9 px-3",
          )}
        >
          <ArrowLeft data-icon="inline-start" />
          Back to dashboard
        </Link>

        {oppId ? (
          <Link
            href={`/opportunities/${oppId}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-9 px-3",
            )}
          >
            Opportunity
            <ArrowRight data-icon="inline-end" />
          </Link>
        ) : null}
      </div>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-end">
        <header className="flex max-w-3xl flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2">
            <FileText aria-hidden className="size-3.5" />
            Saved draft
          </Badge>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              {opportunity ? (
                <>
                  Opportunity ·{" "}
                  <Link
                    href={`/opportunities/${opportunity.id}`}
                    className="text-foreground underline underline-offset-4"
                  >
                    {opportunity.title}
                  </Link>
                </>
              ) : (
                "Unlinked draft"
              )}
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Continue refining your bid draft.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
              Rework the evidence inputs, regenerate sections if needed, and save
              the rich-text draft back to your private dashboard.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Draft metadata</CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles aria-hidden className="size-4" />
              {draft.model}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm leading-6 text-muted-foreground">
            <p>Prompt version {draft.prompt_version}</p>
            <p>Updated {formatDateTime(draft.updated_at)}</p>
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Draft editing checklist"
        className="grid gap-3 md:grid-cols-3"
      >
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Status</CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              <BadgeCheck aria-hidden className="size-4" />
              Editable
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Update inputs or edit the generated answer directly.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Storage</CardDescription>
            <CardTitle className="text-base">Markdown-backed</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            The editor stays rich text, while saved output remains portable.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Review</CardDescription>
            <CardTitle className="text-base">Human verified</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Check requirements and facts against the source before submitting.
          </CardContent>
        </Card>
      </section>

      {oppId ? (
        <BidWorkbench
          opportunityId={oppId}
          draftId={draft.id}
          initial={{
            strengths: inputs.strengths,
            experience: inputs.experience,
            compliance: inputs.compliance,
            opportunity_context: inputs.opportunity_context,
            output_text: draft.output_text,
          }}
        />
      ) : (
        <Card role="status" aria-live="polite">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <div
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-muted"
            >
              <FileText className="size-4" />
            </div>
            <div className="flex max-w-sm flex-col gap-1">
              <p className="font-medium">This draft is not linked</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Create a new assistant session from an opportunity page so the
                draft can include source context.
              </p>
            </div>
            <Link
              href="/opportunities"
              className={cn(buttonVariants(), "min-h-10 px-4")}
            >
              Browse opportunities
              <ArrowRight data-icon="inline-end" />
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
