"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const forgotSchema = z.object({
  email: z
    .string()
    .min(1, "Enter your email")
    .email("Enter a valid email address"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const form = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  function onSubmit(values: ForgotFormValues) {
    form.clearErrors("root");
    startTransition(async () => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        values.email,
        { redirectTo },
      );

      if (error) {
        form.setError("root", { type: "server", message: error.message });
        return;
      }

      setSent(true);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            We&apos;ll email you a secure link to choose a new password.
          </CardDescription>
          <CardAction>
            <Badge variant="secondary">Email link</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col gap-4 rounded-lg border bg-muted/40 p-4">
              <div className="flex gap-3">
                <Mail
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                />
                <div className="flex flex-col gap-2">
                  <p className="font-medium leading-snug">Check your inbox</p>
                  <FieldDescription>
                    If an account exists for that email, we sent reset
                    instructions. The link expires after a short time for
                    security.
                  </FieldDescription>
                </div>
              </div>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "inline-flex w-full justify-center",
                )}
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-6"
              noValidate
            >
              <FieldGroup>
                {form.formState.errors.root?.message ? (
                  <FieldError>{form.formState.errors.root.message}</FieldError>
                ) : null}

                <Field data-invalid={!!form.formState.errors.email}>
                  <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="m@example.com"
                    aria-invalid={!!form.formState.errors.email}
                    {...form.register("email")}
                  />
                  {form.formState.errors.email?.message ? (
                    <FieldError errors={[form.formState.errors.email]} />
                  ) : null}
                </Field>

                <Field>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <Loader2
                        aria-hidden
                        data-icon="inline-start"
                        className="animate-spin"
                      />
                    ) : null}
                    {isPending ? "Sending..." : "Send reset link"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-foreground underline underline-offset-4"
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            Back to sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
