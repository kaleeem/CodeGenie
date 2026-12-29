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

  const isProjects =
    pathname.startsWith("/dashboard") || pathname.startsWith("/playground");
  const isSignIn = pathname.startsWith("/auth/sign-in");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--base)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1152px] items-center justify-between gap-4 px-6 sm:px-8">
        <BrandLink href="/" />

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className={cn(
              isProjects && "bg-[var(--raised)] text-[var(--ink)]"
            )}
          >
            <Link
              href="/dashboard"
              aria-current={isProjects ? "page" : undefined}
            >
              Projects
            </Link>
          </Button>
          <ThemeToggle />
          {user ? (
            <UserButton />
          ) : (
            !isSignIn && (
              <Button variant="secondary" size="sm" asChild>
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
