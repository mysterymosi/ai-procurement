import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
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

export default async function OpportunityBidPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/opportunities/${id}/bid`);
  }

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!opportunity) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_name, sector, bio, company_facts")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <Link
        href={`/opportunities/${opportunity.id}`}
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "w-fit min-h-9 px-3",
        )}
      >
        <ArrowLeft data-icon="inline-start" />
        Back to listing
      </Link>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-end">
        <header className="flex max-w-3xl flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2">
            <Sparkles aria-hidden className="size-3.5" />
            AI bid assistant
          </Badge>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Opportunity ·{" "}
              <Link
                href={`/opportunities/${opportunity.id}`}
                className="text-foreground underline underline-offset-4"
              >
                {opportunity.title}
              </Link>
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Turn opportunity context into a workable first draft.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
              Combine your company profile
              {profile?.company_name ? ` (${profile.company_name})` : ""} with
              structured notes, generate a rich-text draft, then save it back to
              your dashboard.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Drafting mode</CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              <BadgeCheck aria-hidden className="size-4" />
              Human verified
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            AI output is a starting point. Verify requirements, attachments, and
            facts before submitting.
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Bid drafting workflow"
        className="grid gap-3 md:grid-cols-3"
      >
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Step 01</CardDescription>
            <CardTitle className="text-base">Add evidence</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Capture strengths, experience, compliance, and extra context.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Step 02</CardDescription>
            <CardTitle className="text-base">Generate draft</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Create a structured response based on the saved opportunity.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="gap-2">
            <CardDescription>Step 03</CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText aria-hidden className="size-4" />
              Edit and save
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Refine in rich text while keeping Markdown as the saved format.
          </CardContent>
        </Card>
      </section>

      <BidWorkbench opportunityId={opportunity.id} />
    </div>
  );
}
