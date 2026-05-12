import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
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
import { OpportunitiesFilters } from "@/components/opportunities-filters";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

function escapeIlike(raw: string) {
  return raw.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

type SearchParams = {
  q?: string;
  country?: string;
  type?: string;
  deadline_from?: string;
  deadline_to?: string;
};

function activeFilterCount(sp: SearchParams) {
  let n = 0;
  if (sp.q?.trim()) n++;
  if (sp.country?.trim()) n++;
  if (sp.type === "procurement" || sp.type === "grant") n++;
  if (sp.deadline_from?.trim()) n++;
  if (sp.deadline_to?.trim()) n++;
  return n;
}

function formatDateShort(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDeadline(value: string | null) {
  if (!value) return "No deadline listed";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "No deadline listed";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function deadlineStatus(value: string | null) {
  if (!value) return "Open deadline";

  const deadline = new Date(value);
  if (Number.isNaN(deadline.getTime())) return "Open deadline";

  const now = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;
  const days = Math.ceil((deadline.getTime() - now.getTime()) / msPerDay);

  if (days < 0) return "Deadline passed";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days <= 14) return `Due in ${days} days`;
  return "Upcoming";
}

function activeFilterChips(sp: SearchParams) {
  const chips: Array<{ key: keyof SearchParams; label: string }> = [];
  if (sp.q?.trim()) chips.push({ key: "q", label: `Keyword: ${sp.q.trim()}` });
  if (sp.country?.trim())
    chips.push({ key: "country", label: `Country: ${sp.country.trim()}` });
  if (sp.type === "procurement" || sp.type === "grant")
    chips.push({
      key: "type",
      label: `Type: ${sp.type[0].toUpperCase()}${sp.type.slice(1)}`,
    });
  if (sp.deadline_from?.trim())
    chips.push({
      key: "deadline_from",
      label: `From: ${formatDateShort(sp.deadline_from.trim())}`,
    });
  if (sp.deadline_to?.trim())
    chips.push({
      key: "deadline_to",
      label: `To: ${formatDateShort(sp.deadline_to.trim())}`,
    });
  return chips;
}

function hrefWithoutFilter(sp: SearchParams, key: keyof SearchParams) {
  const next: SearchParams = { ...sp };
  delete next[key];
  return opportunitiesHref(next, 1);
}

function opportunitiesHref(sp: SearchParams, pageNum: number) {
  const q = new URLSearchParams();
  if (sp.q?.trim()) q.set("q", sp.q.trim());
  if (sp.country?.trim()) q.set("country", sp.country.trim());
  if (sp.type === "procurement" || sp.type === "grant") q.set("type", sp.type);
  if (sp.deadline_from?.trim()) q.set("deadline_from", sp.deadline_from.trim());
  if (sp.deadline_to?.trim()) q.set("deadline_to", sp.deadline_to.trim());
  if (pageNum > 1) q.set("page", String(pageNum));
  const qs = q.toString();
  return qs ? `/opportunities?${qs}` : "/opportunities";
}

export default async function OpportunitiesPage(props: {
  searchParams: Promise<SearchParams & { page?: string }>;
}) {
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();

  let query = supabase
    .from("opportunities")
    .select("*", { count: "exact" })
    .order("deadline_at", { ascending: true, nullsFirst: false });

  if (sp.q?.trim()) {
    const term = `%${escapeIlike(sp.q.trim())}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term}`);
  }

  if (sp.country?.trim()) {
    query = query.eq("country", sp.country.trim());
  }

  if (sp.type === "procurement" || sp.type === "grant") {
    query = query.eq("type", sp.type);
  }

  if (sp.deadline_from?.trim()) {
    query = query.gte("deadline_at", sp.deadline_from.trim());
  }

  if (sp.deadline_to?.trim()) {
    query = query.lte("deadline_at", sp.deadline_to.trim());
  }

  const { data: rows, error, count } = await query.range(from, to);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-destructive">
          Could not load opportunities: {error.message}
        </p>
      </div>
    );
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCount = activeFilterCount(sp);
  const chips = activeFilterChips(sp);
  const rowCount = rows?.length ?? 0;
  const resultStart = total > 0 ? from + 1 : 0;
  const resultEnd = total > 0 ? from + rowCount : 0;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <header className="flex max-w-3xl flex-col gap-4">
        <Badge variant="outline" className="w-fit gap-2">
          <Search aria-hidden className="size-3.5" />
          Opportunity discovery
        </Badge>
        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Find the notices worth a serious response.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            Search imported procurement and grant-style opportunities, narrow by
            geography and deadline, then open the ones ready for a bid workflow.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle
                id="filters-heading"
                className="flex items-center gap-2"
              >
                <SlidersHorizontal aria-hidden className="size-4" />
                Search and refine
              </CardTitle>
              <CardDescription>
                Use a few high-signal filters instead of scanning every imported
                notice.
              </CardDescription>
            </div>
            <p
              className="text-sm text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              Showing {resultStart}-{resultEnd} of {total}
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <section aria-labelledby="filters-heading" className="flex flex-col gap-4">
            <OpportunitiesFilters
              defaults={sp}
              hasActiveFilters={activeCount > 0}
            />

            {chips.length > 0 ? (
              <div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3">
                <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
                  Active filters
                </p>
                <ul
                  aria-label="Active filters"
                  className="flex flex-wrap items-center gap-2"
                >
                  {chips.map(({ key, label }) => (
                    <li key={key}>
                      <Link
                        href={hrefWithoutFilter(sp, key)}
                        aria-label={`Remove filter: ${label}`}
                        className="group inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span>{label}</span>
                        <X
                          aria-hidden
                          className="size-3 text-muted-foreground group-hover:text-foreground"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-4" aria-labelledby="results-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2
              id="results-heading"
              className="font-heading text-2xl font-semibold tracking-tight"
            >
              Matching opportunities
            </h2>
            <p className="text-sm text-muted-foreground">
              Ordered by nearest deadline first.
            </p>
          </div>
          <p className="text-sm text-muted-foreground tabular-nums">
            Page {page} of {totalPages}
          </p>
        </div>

        {rows && rows.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {rows.map((o) => (
              <li key={o.id}>
                <Card className="transition-shadow hover:ring-foreground/20 motion-reduce:transition-none">
                  <CardHeader>
                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
                      <div className="flex min-w-0 flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary" className="capitalize">
                            {o.type}
                          </Badge>
                          {o.country ? (
                            <Badge variant="outline" className="gap-1">
                              <MapPin aria-hidden className="size-3" />
                              {o.country}
                            </Badge>
                          ) : null}
                          <Badge variant="outline" className="gap-1">
                            <Clock aria-hidden className="size-3" />
                            {deadlineStatus(o.deadline_at)}
                          </Badge>
                        </div>

                        <CardTitle className="text-xl leading-snug">
                          <Link
                            href={`/opportunities/${o.id}`}
                            className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            {o.title}
                          </Link>
                        </CardTitle>

                        <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays aria-hidden className="size-4" />
                            Deadline {formatDeadline(o.deadline_at)}
                          </span>
                          <span>Source {o.source ?? "manual"}</span>
                        </CardDescription>
                      </div>
                      <Link
                        href={`/opportunities/${o.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "min-h-9",
                        )}
                        aria-label={`View ${o.title}`}
                      >
                        View
                        <ArrowRight data-icon="inline-end" />
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="max-w-3xl text-muted-foreground line-clamp-2 text-sm leading-6 whitespace-pre-wrap">
                      {o.description}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Link
                      href={`/opportunities/${o.id}`}
                      className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Review details
                    </Link>
                  </CardFooter>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <Card role="status" aria-live="polite">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="font-medium">No matching opportunities</p>
              <p className="max-w-sm text-sm text-muted-foreground text-pretty">
                Try removing a filter or widening your deadline window.
              </p>
              {activeCount > 0 ? (
                <Link
                  href="/opportunities"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-2 min-h-9",
                  )}
                >
                  Clear all filters
                </Link>
              ) : null}
            </CardContent>
          </Card>
        )}

        {totalPages > 1 ? (
          <nav
            aria-label="Pagination"
            className="flex items-center justify-between gap-3 pt-4"
          >
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {resultStart}-{resultEnd} of {total}
            </p>
            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link
                  href={opportunitiesHref(sp, page - 1)}
                  aria-label="Go to previous page"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-9",
                  )}
                >
                  Previous
                </Link>
              ) : null}
              {page < totalPages ? (
                <Link
                  href={opportunitiesHref(sp, page + 1)}
                  aria-label="Go to next page"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-9",
                  )}
                >
                  Next
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
