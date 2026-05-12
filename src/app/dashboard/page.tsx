import Link from "next/link";
import {
  ArrowRight,
  BookmarkCheck,
  CalendarDays,
  FileText,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardWelcomeEffect } from "@/components/dashboard-welcome-effect";
import { cn } from "@/lib/utils";

type OpportunityEmbed = {
  id: string;
  title: string;
  deadline_at: string | null;
  country: string | null;
  type: string;
} | null;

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

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: savedRows } = await supabase
    .from("saved_opportunities")
    .select(
      "saved_at, opportunity_id, opportunities ( id, title, deadline_at, country, type )",
    )
    .eq("user_id", user.id)
    .order("saved_at", { ascending: false });

  const { data: draftRows } = await supabase
    .from("bid_drafts")
    .select(
      "id, updated_at, opportunity_id, opportunities ( id, title ), output_text",
    )
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("updated_at", { ascending: false });

  const savedCount = savedRows?.length ?? 0;
  const draftCount = draftRows?.length ?? 0;
  const recentSaved = savedRows?.[0]?.saved_at
    ? formatDate(savedRows[0].saved_at)
    : "None yet";

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <DashboardWelcomeEffect />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
        <header className="flex max-w-3xl flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2">
            <Sparkles aria-hidden className="size-3.5" />
            Private workspace
          </Badge>
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Your bid response cockpit.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
              Track saved notices, return to draft responses, and keep your
              procurement work scoped to your account.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Signed in as</CardDescription>
            <CardTitle className="truncate text-base">{user.email}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Saved listings and drafts are protected by Supabase RLS.
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Dashboard summary"
        className="grid gap-3 md:grid-cols-3"
      >
        <Card>
          <CardHeader className="gap-3">
            <div
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-muted"
            >
              <BookmarkCheck className="size-4" />
            </div>
            <div className="flex flex-col gap-1">
              <CardDescription>Saved opportunities</CardDescription>
              <CardTitle className="text-3xl tabular-nums">
                {savedCount}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="gap-3">
            <div
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-muted"
            >
              <FileText className="size-4" />
            </div>
            <div className="flex flex-col gap-1">
              <CardDescription>Active drafts</CardDescription>
              <CardTitle className="text-3xl tabular-nums">
                {draftCount}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="gap-3">
            <div
              aria-hidden
              className="flex size-10 items-center justify-center rounded-xl bg-muted"
            >
              <CalendarDays className="size-4" />
            </div>
            <div className="flex flex-col gap-1">
              <CardDescription>Last saved</CardDescription>
              <CardTitle className="text-lg tabular-nums">
                {recentSaved}
              </CardTitle>
            </div>
          </CardHeader>
        </Card>
      </section>

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Work queue</CardTitle>
              <CardDescription>
                Saved opportunities and AI-generated drafts in one place.
              </CardDescription>
            </div>
            <Link
              href="/opportunities"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "min-h-9",
              )}
            >
              Browse more
              <ArrowRight data-icon="inline-end" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="saved" className="flex flex-col gap-5">
            <TabsList>
              <TabsTrigger value="saved">
                Saved opportunities
                <Badge variant="secondary" className="ml-1">
                  {savedCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="drafts">
                Drafts
                <Badge variant="secondary" className="ml-1">
                  {draftCount}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="saved" className="mt-0">
              {savedCount === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                    <div
                      aria-hidden
                      className="flex size-10 items-center justify-center rounded-xl bg-muted"
                    >
                      <BookmarkCheck className="size-4" />
                    </div>
                    <div className="flex max-w-sm flex-col gap-1">
                      <p className="font-medium">No saved opportunities yet</p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Browse opportunities and save the notices worth tracking.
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
              ) : (
                <div className="overflow-hidden rounded-xl border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Opportunity</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Saved</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(savedRows ?? []).map((row) => {
                        const o = row.opportunities as unknown as OpportunityEmbed;
                        return (
                          <TableRow key={row.opportunity_id}>
                            <TableCell className="max-w-md">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium leading-snug">
                                  {o?.title ?? "Unavailable opportunity"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {o?.country ?? "No geography listed"}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {o?.type ? (
                                <Badge variant="secondary" className="capitalize">
                                  {o.type}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground tabular-nums">
                              {formatDate(o?.deadline_at ?? null)}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground tabular-nums">
                              {formatDate(row.saved_at)}
                            </TableCell>
                            <TableCell className="text-right">
                              {o?.id ? (
                                <Link
                                  href={`/opportunities/${o.id}`}
                                  className={cn(
                                    buttonVariants({
                                      variant: "outline",
                                      size: "sm",
                                    }),
                                    "min-h-9",
                                  )}
                                >
                                  Open
                                </Link>
                              ) : null}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="drafts" className="mt-0">
              {draftCount === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                    <div
                      aria-hidden
                      className="flex size-10 items-center justify-center rounded-xl bg-muted"
                    >
                      <FileText className="size-4" />
                    </div>
                    <div className="flex max-w-sm flex-col gap-1">
                      <p className="font-medium">No active drafts yet</p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Open an opportunity and use the AI bid assistant to
                        create your first editable response draft.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="overflow-hidden rounded-xl border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Draft</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead>Output</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(draftRows ?? []).map((d) => {
                        const o = d.opportunities as unknown as OpportunityEmbed;
                        const outputLength = d.output_text?.trim().length ?? 0;
                        return (
                          <TableRow key={d.id}>
                            <TableCell className="max-w-md">
                              <div className="flex flex-col gap-1">
                                <span className="font-medium leading-snug">
                                  {o?.title ?? "Untitled draft"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  Draft ID {d.id.slice(0, 8)}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground tabular-nums">
                              {formatDateTime(d.updated_at)}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground tabular-nums">
                              {outputLength.toLocaleString()} chars
                            </TableCell>
                            <TableCell className="text-right">
                              <Link
                                href={`/drafts/${d.id}`}
                                className={cn(
                                  buttonVariants({ variant: "outline", size: "sm" }),
                                  "min-h-9",
                                )}
                              >
                                Edit
                              </Link>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter>
          <p className="text-sm leading-6 text-muted-foreground">
            Your dashboard is account-scoped; other users cannot see these saved
            opportunities or draft outputs.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
