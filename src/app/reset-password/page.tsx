import Link from "next/link";
import { ResetPasswordForm } from "./reset-password-form";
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
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:px-8">
      <section className="hidden max-w-3xl flex-col gap-6 lg:flex">
        <Badge variant="outline" className="w-fit gap-2">
          <Sparkles aria-hidden />
          Secure your account
        </Badge>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Finish resetting your password.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
            After you save a new password, you&apos;ll land on your dashboard
            with the same saved notices and drafts as before.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        {user ? (
          <ResetPasswordForm />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Session required</CardTitle>
              <CardDescription>
                Open the reset link from your email to continue. Links expire
                after a short time — request a fresh one if needed.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Link
                href="/forgot-password"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
              >
                Request a new link
              </Link>
            </CardContent>
            <CardFooter className="justify-center text-sm text-muted-foreground">
              <Link
                href="/login"
                className="text-foreground underline underline-offset-4"
              >
                Back to sign in
              </Link>
            </CardFooter>
          </Card>
        )}
      </section>
    </div>
  );
}
