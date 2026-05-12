"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Enter your email")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

function redirectErrorMessage(code?: string) {
  if (code === "auth") return "Authentication failed. Try again.";
  if (code === "missing_code") return "Missing confirmation code.";
  return null;
}

export function LoginForm({
  className,
  next,
  error,
}: {
  className?: string;
  next?: string;
  error?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [hideUrlHint, setHideUrlHint] = React.useState(false);

  const urlAuthHint =
    hideUrlHint ? null : redirectErrorMessage(error);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  function onSubmit(values: LoginFormValues) {
    setHideUrlHint(true);
    form.clearErrors("root");
    startTransition(async () => {
      const supabase = createClient();
      const { error: signErr } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (signErr) {
        form.setError("root", {
          type: "server",
          message: signErr.message,
        });
        return;
      }

      router.push(next && next.startsWith("/") ? next : "/dashboard");
      router.refresh();
    });
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <Card>
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>
            Enter your credentials to open your bid workspace.
          </CardDescription>
          <CardAction>
            <Badge variant="secondary">Secure login</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
            noValidate
          >
            <FieldGroup>
              {(urlAuthHint || form.formState.errors.root?.message) && (
                <FieldError>
                  {urlAuthHint ?? form.formState.errors.root?.message}
                </FieldError>
              )}

              <Field data-invalid={!!form.formState.errors.email}>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  id="login-email"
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

              <Field data-invalid={!!form.formState.errors.password}>
                <div className="flex items-center gap-2">
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Link
                    href="https://supabase.com/dashboard/project/_/auth/users"
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto text-muted-foreground text-sm underline-offset-4 hover:underline"
                  >
                    Reset via Supabase
                  </Link>
                </div>
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                {form.formState.errors.password?.message ? (
                  <FieldError errors={[form.formState.errors.password]} />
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
                  {isPending ? "Signing in..." : "Sign in"}
                  {!isPending ? (
                    <ArrowRight aria-hidden data-icon="inline-end" />
                  ) : null}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-foreground underline underline-offset-4"
          >
            Sign up
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
