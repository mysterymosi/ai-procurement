import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/app/profile/profile-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Building2, FileText, Sparkles, UserRound } from "lucide-react";

function hasValue(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const initial = {
    display_name: profile?.display_name ?? "",
    company_name: profile?.company_name ?? "",
    sector: profile?.sector ?? "",
    bio: profile?.bio ?? "",
  };
  const completedFields = Object.values(initial).filter(hasValue).length;
  const completionLabel = `${completedFields}/4 fields ready`;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
        <header className="flex max-w-3xl flex-col gap-4">
          <Badge variant="outline" className="w-fit gap-2">
            <Sparkles aria-hidden />
            AI context profile
          </Badge>
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Tune the company context behind every bid draft.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
              Keep your identity, company focus, and positioning up to date so
              the assistant can ground responses in facts you trust.
            </p>
          </div>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Profile readiness</CardTitle>
            <CardDescription>{completionLabel}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-4">
              <span className="text-4xl font-semibold tracking-tight">
                {Math.round((completedFields / 4) * 100)}%
              </span>
              <Badge variant={completedFields === 4 ? "default" : "secondary"}>
                {completedFields === 4 ? "Complete" : "In progress"}
              </Badge>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              aria-label={completionLabel}
              role="img"
            >
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(completedFields / 4) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ProfileForm initial={initial} />

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>What this powers</CardTitle>
              <CardDescription>
                Saved here once, reused across your bid workflow.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex gap-3">
                <UserRound aria-hidden className="mt-0.5 size-4 text-muted-foreground" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Author voice</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Display name and biography help proposals sound consistent.
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex gap-3">
                <Building2 aria-hidden className="mt-0.5 size-4 text-muted-foreground" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Company fit</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Company and sector details give AI drafts stronger context.
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex gap-3">
                <FileText aria-hidden className="mt-0.5 size-4 text-muted-foreground" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Draft grounding</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Clear defaults reduce repetitive edits in every response.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/40">
            <CardHeader>
              <CardTitle>Writing tip</CardTitle>
              <CardDescription>
                Keep the bio specific: capabilities, regions, certifications,
                delivery strengths, and proof points beat generic marketing
                copy.
              </CardDescription>
            </CardHeader>
          </Card>
        </aside>
      </section>
    </div>
  );
}
