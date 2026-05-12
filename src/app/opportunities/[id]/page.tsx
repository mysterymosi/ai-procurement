import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ExternalLink,
  Globe2,
  MapPin,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SaveOpportunityButton } from "@/components/save-opportunity-button";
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

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Not specified";

  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function OpportunityDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("opportunities")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !row) {
    notFound();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let initiallySaved = false;
  if (user) {
    const { data: savedRow } = await supabase
      .from("saved_opportunities")
      .select("opportunity_id")
      .eq("user_id", user.id)
      .eq("opportunity_id", id)
      .maybeSingle();
    initiallySaved = !!savedRow;
  }

  const location = [row.country, row.region].filter(Boolean).join(", ");
  const bidHref = user
    ? `/opportunities/${row.id}/bid`
    : `/login?next=/opportunities/${row.id}/bid`;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 lg:px-8">
      <Link
        href="/opportunities"
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "w-fit min-h-9 px-3",
        )}
      >
        <ArrowLeft data-icon="inline-start" />
        Back to opportunities
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <main className="flex flex-col gap-6">
          <Card>
            <CardHeader className="gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="capitalize">
                  {row.type}
                </Badge>
                {row.country ? (
                  <Badge variant="outline">{row.country}</Badge>
                ) : null}
                {row.region ? <Badge variant="outline">{row.region}</Badge> : null}
              </div>

              <div className="flex flex-col gap-3">
                <CardTitle className="max-w-3xl text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
                  {row.title}
                </CardTitle>
                <CardDescription className="max-w-2xl text-base leading-7 text-pretty">
                  Review the opportunity details, save it for later, or start a
                  structured AI-assisted bid draft from your company profile.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarDays className="size-4" aria-hidden />
                    Deadline
                  </dt>
                  <dd className="font-medium">{formatDate(row.deadline_at)}</dd>
                </div>
                <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden />
                    Location
                  </dt>
                  <dd className="font-medium">{location || "Not specified"}</dd>
                </div>
                <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Globe2 className="size-4" aria-hidden />
                    Source
                  </dt>
                  <dd className="font-medium">{row.source ?? "Not specified"}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opportunity summary</CardTitle>
              <CardDescription>
                Original listing description from the imported source.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="max-w-3xl whitespace-pre-wrap text-base leading-7 text-muted-foreground">
                {row.description || "No description provided."}
              </p>
            </CardContent>
          </Card>
        </main>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Card>
            <CardHeader>
              <CardTitle>Next step</CardTitle>
              <CardDescription>
                Save this opportunity or generate a first draft.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Link
                href={bidHref}
                className={cn(
                  buttonVariants(),
                  "min-h-11 justify-between px-4 text-base",
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles data-icon="inline-start" />
                  AI bid assistant
                </span>
                <ArrowRight data-icon="inline-end" />
              </Link>
              <SaveOpportunityButton
                opportunityId={row.id}
                initiallySaved={initiallySaved}
                isAuthenticated={!!user}
                className="min-h-11 px-4 text-base"
              />
              {row.source_url ? (
                <a
                  href={row.source_url}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-11 px-4 text-base",
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  Official listing
                  <ExternalLink data-icon="inline-end" />
                </a>
              ) : null}
            </CardContent>
            <CardFooter className="flex-col items-start gap-3">
              <Separator />
              <p className="text-sm leading-6 text-muted-foreground">
                Verify deadlines, attachments, and eligibility on the official
                source before submitting.
              </p>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4 text-sm">
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Deadline</dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(row.deadline_at)}
                  </dd>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Published</dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(row.published_at)}
                  </dd>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Type</dt>
                  <dd className="font-medium capitalize">{row.type}</dd>
                </div>
                <Separator />
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Geography</dt>
                  <dd className="font-medium">{location || "Not specified"}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
