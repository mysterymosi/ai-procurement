"use client";

import { useTransition } from "react";
import { signOut } from "@/app/actions/auth";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

export function SignOutMenuItem() {
  const [pending, start] = useTransition();
  return (
    <DropdownMenuItem
      disabled={pending}
      onClick={() => {
        start(async () => {
          await signOut();
        });
      }}
    >
      Sign out
    </DropdownMenuItem>
  );
}
