import { LoginForm } from "@/app/login/login-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, LockKeyhole, Sparkles } from "lucide-react";

export default async function LoginPage(props: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await props.searchParams;
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
      <section className="hidden max-w-3xl flex-col gap-6 lg:flex">
        <Badge variant="outline" className="w-fit gap-2">
          <Sparkles aria-hidden />
          Private bid workspace
        </Badge>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Pick up your saved opportunities and draft responses.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            Sign in to return to your procurement pipeline, review saved notices,
            and keep AI-assisted bid drafting tied to your account.
          </p>
        </div>

        <Card className="max-w-2xl bg-muted/40">
          <CardHeader>
            <CardTitle>What stays with you</CardTitle>
            <CardDescription>
              Your workspace context follows you across sessions.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3">
              <FileText
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Draft history</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Resume bid responses without rebuilding context.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <LockKeyhole
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Account scoped</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Saved notices and profile defaults stay private to you.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <LoginForm key={sp.error ?? "_"} next={sp.next} error={sp.error} />
        <Separator />
        <p className="text-center text-sm text-muted-foreground">
          Protected by Supabase Auth and row-level workspace access.
        </p>
      </section>
    </div>
  );
}
