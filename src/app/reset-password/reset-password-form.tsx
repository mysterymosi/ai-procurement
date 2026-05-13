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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetFormValues = z.infer<typeof resetSchema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  function onSubmit(values: ResetFormValues) {
    form.clearErrors("root");
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        form.setError("root", { type: "server", message: error.message });
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Choose a new password</CardTitle>
          <CardDescription>
            Signed in from your reset link — set a strong password to secure
            your workspace.
          </CardDescription>
          <CardAction>
            <Badge variant="secondary">Recovery session</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
            noValidate
          >
            <FieldGroup>
              {form.formState.errors.root?.message ? (
                <FieldError>{form.formState.errors.root.message}</FieldError>
              ) : null}

              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="reset-password">New password</FieldLabel>
                <PasswordInput
                  id="reset-password"
                  autoComplete="new-password"
                  aria-invalid={!!form.formState.errors.password}
                  {...form.register("password")}
                />
                {form.formState.errors.password?.message ? (
                  <FieldError errors={[form.formState.errors.password]} />
                ) : null}
              </Field>

              <Field data-invalid={!!form.formState.errors.confirmPassword}>
                <FieldLabel htmlFor="reset-password-confirm">
                  Confirm password
                </FieldLabel>
                <PasswordInput
                  id="reset-password-confirm"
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
                  {isPending ? "Updating..." : "Update password"}
                  {!isPending ? (
                    <ArrowRight aria-hidden data-icon="inline-end" />
                  ) : null}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          Wrong account?{" "}
          <Link
            href="/login"
            className="text-foreground underline underline-offset-4"
          >
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
