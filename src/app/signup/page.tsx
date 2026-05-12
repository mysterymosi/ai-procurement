import { SignupForm } from "./signup-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bot, BookmarkCheck, FilePlus2, Sparkles } from "lucide-react";

export default function SignupPage() {
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
      <section className="hidden max-w-3xl flex-col gap-6 lg:flex">
        <Badge variant="outline" className="w-fit gap-2">
          <Sparkles aria-hidden />
          New workspace
        </Badge>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Build a focused workspace for procurement opportunities.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            Create an account to save relevant notices, draft stronger bid
            responses, and keep company context ready for each opportunity.
          </p>
        </div>

        <Card className="max-w-2xl bg-muted/40">
          <CardHeader>
            <CardTitle>Start with the core workflow</CardTitle>
            <CardDescription>
              Your account unlocks the workspace features used across the app.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <BookmarkCheck
                aria-hidden
                className="size-4 text-muted-foreground"
              />
              <p className="font-medium">Save notices</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Keep priority opportunities in one place.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Bot aria-hidden className="size-4 text-muted-foreground" />
              <p className="font-medium">Draft with AI</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Generate first-pass responses with context.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <FilePlus2
                aria-hidden
                className="size-4 text-muted-foreground"
              />
              <p className="font-medium">Return later</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Resume active drafts from your dashboard.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section>
        <SignupForm />
      </section>
    </div>
  );
}
