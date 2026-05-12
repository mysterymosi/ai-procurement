import Link from "next/link";
import {
  ChevronDown,
  LayoutDashboard,
  Shield,
  UserRound,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SignOutMenuItem } from "@/components/sign-out-menu-item";
import { SiteNavLink } from "@/components/site-nav-link";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminRaw = process.env.ADMIN_EMAILS ?? "";
  const adminSet = new Set(
    adminRaw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
  const isAdmin =
    !!user?.email && adminSet.has(user.email.toLowerCase());
  const userInitial = user?.email?.slice(0, 1).toUpperCase() ?? "A";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            className="group flex min-h-11 items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label="AI Procurement home"
          >
            <span className="font-heading text-sm font-semibold tracking-tight sm:text-base">
              AI Procurement
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border bg-card p-1 text-sm font-medium md:flex"
          >
            <SiteNavLink href="/opportunities">Opportunities</SiteNavLink>
            {user ? (
              <>
                <SiteNavLink href="/dashboard">Dashboard</SiteNavLink>
                <SiteNavLink href="/profile">Profile</SiteNavLink>
                {isAdmin ? (
                  <SiteNavLink href="/admin/import">Admin</SiteNavLink>
                ) : null}
              </>
            ) : null}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "min-h-10 gap-2 px-2.5",
                )}
              >
                <span
                  aria-hidden
                  className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground"
                >
                  {userInitial}
                </span>
                <span className="hidden max-w-36 truncate sm:inline">
                  Account
                </span>
                <ChevronDown data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuGroup>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="flex flex-col gap-1">
                    <span className="text-foreground">Signed in</span>
                    <span className="truncate font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link href="/dashboard" />}>
                      <LayoutDashboard data-icon="inline-start" />
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem render={<Link href="/profile" />}>
                      <UserRound data-icon="inline-start" />
                      Profile
                    </DropdownMenuItem>
                    {isAdmin ? (
                      <DropdownMenuItem render={<Link href="/admin/import" />}>
                        <Shield data-icon="inline-start" />
                        Admin import
                      </DropdownMenuItem>
                    ) : null}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <SignOutMenuItem />
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenuGroup>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "min-h-10 px-3",
                )}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className={cn(buttonVariants(), "min-h-10 px-3")}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
