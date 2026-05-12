"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { saveOpportunity, unsaveOpportunity } from "@/app/actions/saved";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SaveOpportunityButton({
  opportunityId,
  initiallySaved,
  isAuthenticated,
  className,
}: {
  opportunityId: string;
  initiallySaved: boolean;
  isAuthenticated: boolean;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(initiallySaved);

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?next=/opportunities/${opportunityId}`}
        className={cn(buttonVariants({ variant: "outline" }), className)}
      >
        Log in to save
      </Link>
    );
  }

  function toggle() {
    start(async () => {
      const next = !saved;
      setSaved(next);
      const result = next
        ? await saveOpportunity(opportunityId)
        : await unsaveOpportunity(opportunityId);
      if ("error" in result && result.error) {
        setSaved(!next);
      }
    });
  }

  return (
    <Button
      type="button"
      variant={saved ? "secondary" : "outline"}
      disabled={pending}
      onClick={toggle}
      className={className}
    >
      {saved ? "Saved" : "Save opportunity"}
    </Button>
  );
}
