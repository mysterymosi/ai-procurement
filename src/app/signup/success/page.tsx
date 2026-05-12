import Link from "next/link";
import { CheckCircle2, MailCheck, ShieldCheck } from "lucide-react";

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

export default function SignupSuccessPage() {
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
      <section className="flex max-w-3xl flex-col gap-6">
        <Badge variant="outline" className="w-fit gap-2">
          <CheckCircle2 aria-hidden />
          Account created
        </Badge>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Check your inbox to confirm your email.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            We sent a confirmation link to the email address you used during
            signup. After confirming, you can sign in and start building your
            procurement workspace.
          </p>
        </div>

        <Card className="max-w-2xl bg-muted/40">
          <CardHeader>
            <CardTitle>What happens next</CardTitle>
            <CardDescription>
              Complete email verification before returning to the app.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3">
              <MailCheck
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Open the email</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Click the confirmation link from Supabase Auth.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <ShieldCheck
                aria-hidden
                className="mt-0.5 size-4 text-muted-foreground"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Return securely</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  The callback will complete your session after verification.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Ready after confirming?</CardTitle>
            <CardDescription>
              Once your email is verified, sign in to continue to your
              dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link
              href="/login"
              className={buttonVariants({ className: "w-full" })}
            >
              Go to login
            </Link>
            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                className: "w-full",
              })}
            >
              Back to home
            </Link>
          </CardContent>
          <CardFooter className="justify-center text-sm text-muted-foreground">
            Didn&apos;t receive it? Check spam or try signing up again.
          </CardFooter>
        </Card>
        <Separator />
        <p className="text-center text-sm text-muted-foreground">
          Email confirmation protects workspace access before storing drafts.
        </p>
      </section>
    </div>
  );
}
