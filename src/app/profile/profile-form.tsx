"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfile } from "@/app/actions/profile";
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
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2 } from "lucide-react";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? (
        <Loader2 aria-hidden data-icon="inline-start" className="animate-spin" />
      ) : null}
      {pending ? "Saving..." : "Save profile"}
    </Button>
  );
}

export function ProfileForm({
  initial,
}: {
  initial: {
    display_name: string;
    company_name: string;
    sector: string;
    bio: string;
  };
}) {
  const [state, action] = useActionState(updateProfile, undefined);
  const [values, setValues] = useState(initial);
  const errorMessage =
    state?.error && typeof state.error === "string"
      ? state.error
      : state?.error
        ? "Check the highlighted details and try again."
        : null;
  const isSaved = Boolean(state && "success" in state && state.success);

  return (
    <Card className="min-h-full pb-0">
      <CardHeader>
        <CardTitle>Company details</CardTitle>
        <CardDescription>
          These defaults are included when the bid assistant builds company
          context for new responses.
        </CardDescription>
        <CardAction>
          {isSaved ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
              <CheckCircle2 aria-hidden className="size-3.5" />
              Saved
            </span>
          ) : null}
        </CardAction>
      </CardHeader>
      <form action={action} className="flex flex-1 flex-col">
        <CardContent className="flex-1">
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="display_name">Display name</FieldLabel>
                <Input
                  id="display_name"
                  name="display_name"
                  value={values.display_name}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      display_name: event.target.value,
                    }))
                  }
                  autoComplete="name"
                  placeholder="Alex Morgan"
                />
                <FieldDescription>
                  Used as the human owner of saved drafts.
                </FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="sector">Sector</FieldLabel>
                <Input
                  id="sector"
                  name="sector"
                  value={values.sector}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      sector: event.target.value,
                    }))
                  }
                  placeholder="Renewable energy"
                />
                <FieldDescription>
                  Helps match language to relevant opportunities.
                </FieldDescription>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="company_name">Company name</FieldLabel>
              <Input
                id="company_name"
                name="company_name"
                value={values.company_name}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    company_name: event.target.value,
                  }))
                }
                autoComplete="organization"
                placeholder="Acme Infrastructure Ltd"
              />
              <FieldDescription>
                Appears in generated summaries, capability statements, and
                response drafts.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="bio">Company bio</FieldLabel>
              <Textarea
                id="bio"
                name="bio"
                rows={7}
                value={values.bio}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    bio: event.target.value,
                  }))
                }
                placeholder="Describe your capabilities, regions served, certifications, delivery model, and strongest proof points."
              />
              <FieldDescription>
                Add concrete differentiators so AI output stays specific and
                defensible.
              </FieldDescription>
            </Field>

            {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
            {isSaved ? (
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Your profile defaults are ready for future bid drafts.
              </p>
            ) : null}
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-auto justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Changes only affect drafts created after saving.
          </p>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
