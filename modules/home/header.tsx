"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BrandLink } from "@/components/codegenie/brand";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useCurrentUser } from "@/modules/auth/hooks/use-current-user";
import UserButton from "../auth/components/user-button";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const user = useCurrentUser();

  const isHome = pathname === "/";
  const isWorkspace =
    pathname.startsWith("/dashboard") || pathname.startsWith("/playground");
  const isSignIn = pathname.startsWith("/auth/sign-in");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--base)]/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-[72px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-8">
        <BrandLink href="/" />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <Button
            variant="ghost"
            asChild
            className={cn(
              isHome && "bg-[var(--raised)] text-[var(--ink)]"
            )}
          >
            <Link href="/" aria-current={isHome ? "page" : undefined}>
              Overview
            </Link>
          </Button>
          <Button
            variant="ghost"
            asChild
            className={cn(
              isWorkspace && "bg-[var(--raised)] text-[var(--ink)]"
            )}
          >
            <Link
              href="/dashboard"
              aria-current={isWorkspace ? "page" : undefined}
            >
              Workspace
            </Link>
          </Button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {user ? (
            <>
              {!isWorkspace && (
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="md:hidden"
                >
                  <Link href="/dashboard">Workspace</Link>
                </Button>
              )}
              <UserButton />
            </>
          ) : (
            !isSignIn && (
              <Button variant="secondary" size="sm" asChild className="px-3.5">
                <Link href="/auth/sign-in">
                  Sign in
                  <ArrowUpRight className="hidden h-3.5 w-3.5 sm:inline" />
                </Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
