"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

const signupSchema = z
  .object({
    display_name: z.string().trim(),
    email: z
      .string()
      .min(1, "Enter your email")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

export function SignupForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      display_name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  function onSubmit(values: SignupFormValues) {
    form.clearErrors("root");
    startTransition(async () => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
          data: {
            display_name: values.display_name || undefined,
          },
        },
      });

      if (error) {
        form.setError("root", {
          type: "server",
          message: error.message,
        });
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      router.replace("/signup/success");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>
          Set up your private workspace in under a minute.
        </CardDescription>
        <CardAction>
          <Badge variant="secondary">Free access</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-6"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <FieldGroup>
            {form.formState.errors.root?.message ? (
              <FieldError>{form.formState.errors.root.message}</FieldError>
            ) : null}

            <Field>
              <FieldLabel htmlFor="signup-display_name">
                Display name
              </FieldLabel>
              <Input
                id="signup-display_name"
                autoComplete="name"
                placeholder="Optional"
                {...form.register("display_name")}
              />
              <FieldDescription>
                Used to personalize drafts and dashboard messages.
              </FieldDescription>
            </Field>

            <Field data-invalid={!!form.formState.errors.email}>
              <FieldLabel htmlFor="signup-email">Email</FieldLabel>
              <Input
                id="signup-email"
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
              <FieldLabel htmlFor="signup-password">Password</FieldLabel>
              <PasswordInput
                id="signup-password"
                autoComplete="new-password"
                aria-invalid={!!form.formState.errors.password}
                {...form.register("password")}
              />
              <FieldDescription>
                Use at least 8 characters.
              </FieldDescription>
              {form.formState.errors.password?.message ? (
                <FieldError errors={[form.formState.errors.password]} />
              ) : null}
            </Field>

            <Field data-invalid={!!form.formState.errors.confirmPassword}>
              <FieldLabel htmlFor="signup-confirm-password">
                Confirm password
              </FieldLabel>
              <PasswordInput
                id="signup-confirm-password"
                autoComplete="new-password"
                aria-invalid={!!form.formState.errors.confirmPassword}
                {...form.register("confirmPassword")}
              />
              {form.formState.errors.confirmPassword?.message ? (
                <FieldError
                  errors={[form.formState.errors.confirmPassword]}
                />
              ) : null}
            </Field>

            <Field>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? (
                  <Loader2
                    aria-hidden
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : null}
                {isPending ? "Creating..." : "Create account"}
                {!isPending ? (
                  <ArrowRight aria-hidden data-icon="inline-end" />
                ) : null}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href="/login"
          className="text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </CardFooter>
    </Card>
  );
}
