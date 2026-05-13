import { ForgotPasswordForm } from "./forgot-password-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { KeyRound, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
      <section className="hidden max-w-3xl flex-col gap-6 lg:flex">
        <Badge variant="outline" className="w-fit gap-2">
          <Sparkles aria-hidden />
          Account recovery
        </Badge>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Get back into your workspace without losing context.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            Use the email on your account and we&apos;ll send a one-time link to
            set a new password. Your saved opportunities and drafts stay tied to
            the same account.
          </p>
        </div>

        <Card className="max-w-2xl bg-muted/40">
          <CardHeader>
            <CardTitle>Safe reset flow</CardTitle>
            <CardDescription>
              Links expire quickly and only work from your inbox.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <KeyRound aria-hidden className="size-4 text-muted-foreground" />
              <p className="font-medium">Email link</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Confirm identity before changing credentials.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <ShieldCheck
                aria-hidden
                className="size-4 text-muted-foreground"
              />
              <p className="font-medium">Short-lived</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Unused reset links stop working after a limited window.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <LockKeyhole
                aria-hidden
                className="size-4 text-muted-foreground"
              />
              <p className="font-medium">Same account</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Password updates don&apos;t affect saved data or profile.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <ForgotPasswordForm />
      </section>
    </div>
  );
}
