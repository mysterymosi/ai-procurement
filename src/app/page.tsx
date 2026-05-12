import Link from "next/link";
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  FileText,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const pillars = [
  {
    icon: Search,
    title: "Find the right fit faster",
    description:
      "Search procurement and grant-style opportunities by keyword, country, type, and deadline without digging through portals.",
  },
  {
    icon: BookmarkCheck,
    title: "Keep decisions organised",
    description:
      "Save the opportunities worth pursuing, then return to them from a focused dashboard.",
  },
  {
    icon: Sparkles,
    title: "Draft with context",
    description:
      "Generate editable bid drafts grounded in the opportunity details and your company profile.",
  },
] as const;

const steps = [
  {
    title: "Discover",
    description: "Filter the current opportunity set by intent, geography, and deadline.",
  },
  {
    title: "Shortlist",
    description: "Save promising notices and keep your response queue focused.",
  },
  {
    title: "Respond",
    description: "Open the AI bid assistant and refine a structured draft into your final submission.",
  },
] as const;

const signals = [
  "UK, EU, and US pilot data",
  "Saved opportunities",
  "Editable Markdown drafts",
] as const;

const previewItems = [
  {
    title: "Cloud migration support",
    meta: "Procurement · UK · Deadline Jun 18",
  },
  {
    title: "AI skills programme",
    meta: "Grant · EU · Deadline Jul 03",
  },
] as const;

export default function HomePage() {
  return (
    <main className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(70%_70%_at_50%_0%,var(--muted)_0%,transparent_72%)]"
      />

      <section className="mx-auto grid max-w-6xl gap-12 px-6 pt-16 pb-14 sm:pt-24 sm:pb-18 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
        <div className="flex flex-col items-start gap-7">
          <div className="flex flex-col items-start gap-4">
            <Badge variant="outline" className="gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-primary" />
              AI procurement workspace
            </Badge>

            <h1 className="font-heading max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Draft bids faster—AI structured, profile grounded.
            </h1>
          </div>

          <p className="max-w-2xl text-lg leading-8 text-muted-foreground text-pretty">
            Browse opportunities across the UK, EU, and US pilot datasets, save what
            matters, and generate editable AI drafts grounded in your company
            profile.
          </p>

          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <Link
              href="/opportunities"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 w-full min-w-0 px-3 text-sm sm:w-auto sm:px-5 sm:text-base",
              )}
            >
              <span className="sm:hidden">Browse</span>
              <span className="hidden sm:inline">Browse opportunities</span>
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 w-full min-w-0 px-3 text-sm sm:w-auto sm:px-5 sm:text-base",
              )}
            >
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create free account</span>
            </Link>
          </div>

          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {signals.map((signal) => (
              <li key={signal} className="flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-4 text-foreground" />
                {signal}
              </li>
            ))}
          </ul>
        </div>

        <Card className="relative overflow-hidden">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <Target aria-hidden className="size-4" />
              Live workflow preview
            </CardDescription>
            <CardTitle className="text-2xl">Today&apos;s response queue</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {previewItems.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border bg-muted/30 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <p className="font-medium leading-snug">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.meta}</p>
                  </div>
                  <Badge variant="secondary">Saved</Badge>
                </div>
              </div>
            ))}

            <Separator />

            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-start gap-3">
                <div
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-lg bg-muted"
                >
                  <FileText className="size-4" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Draft generated</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Executive summary, delivery approach, and compliance notes
                    ready to edit.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-label="Product metrics" className="mx-auto max-w-6xl px-6 pb-16 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
          <div className="bg-card p-6">
            <p className="text-3xl font-semibold tracking-tight">3</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Search dimensions: keyword, geography, deadline.
            </p>
          </div>
          <div className="bg-card p-6">
            <p className="text-3xl font-semibold tracking-tight">1</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Focused dashboard for saved opportunities.
            </p>
          </div>
          <div className="bg-card p-6">
            <p className="text-3xl font-semibold tracking-tight">0</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Blank-page starts when drafting a response.
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-8">
        <div className="flex max-w-2xl flex-col gap-3 pb-10">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Why teams use it
          </p>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            A calmer path from discovery to first draft.
          </h2>
          <p className="text-base leading-7 text-muted-foreground">
            The product is intentionally narrow: identify work worth pursuing,
            preserve context, and start the response with structure.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader className="gap-4">
                <div
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground"
                >
                  <Icon className="size-4" />
                </div>
                <div className="flex flex-col gap-2">
                  <CardTitle>{title}</CardTitle>
                  <CardDescription className="leading-6">
                    {description}
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            How it works
          </p>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Simple enough to use between bid deadlines.
          </h2>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            Each step is deep-linkable and preserves the context you need for the
            next one.
          </p>
        </div>

        <ol className="grid gap-3">
          {steps.map(({ title, description }, i) => (
            <li key={title} className="rounded-2xl border bg-card p-5">
              <div className="grid gap-4 sm:grid-cols-[4rem_1fr] sm:items-start">
                <span className="font-heading text-3xl font-semibold tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-heading text-lg font-medium">{title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 lg:px-8">
        <Card className="overflow-hidden">
          <CardHeader className="gap-6 p-8 sm:p-10">
            <div className="flex max-w-2xl flex-col gap-3">
              <Badge variant="secondary" className="w-fit">
                Ready when your next notice drops
              </Badge>
              <CardTitle className="font-heading text-3xl tracking-tight text-balance">
                Start with the opportunities. Draft when one looks worth a bid.
              </CardTitle>
              <CardDescription className="text-base leading-7">
                Browse the current opportunity set now, or create an account to
                save notices and generate AI-assisted drafts.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 px-8 pb-8 sm:flex sm:flex-wrap sm:items-center sm:px-10 sm:pb-10">
            <Link
              href="/opportunities"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 w-full min-w-0 px-3 text-sm sm:w-auto sm:px-5 sm:text-base",
              )}
            >
              <span className="sm:hidden">Browse</span>
              <span className="hidden sm:inline">Browse opportunities</span>
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 w-full min-w-0 px-3 text-sm sm:w-auto sm:px-5 sm:text-base",
              )}
            >
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create free account</span>
            </Link>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
