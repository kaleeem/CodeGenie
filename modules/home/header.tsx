"use client";

import { useEffect, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);

  const isLanding = pathname === "/";
  const isProjects =
    pathname.startsWith("/dashboard") || pathname.startsWith("/playground");
  const isSignIn = pathname.startsWith("/auth/sign-in");

  useEffect(() => {
    if (!isLanding) {
      setScrolled(false);
      return;
    }

    const update = () => {
      setScrolled(window.scrollY > 40);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [isLanding]);

  return (
    <header
      className={cn(
        "z-40 border-b border-[var(--line)] bg-[var(--base)]/95 backdrop-blur-sm",
        isLanding
          ? cn(
              "fixed inset-x-0 top-0 transition-[transform,opacity] duration-200",
              !scrolled &&
                "-translate-y-full opacity-0 pointer-events-none focus-within:translate-y-0 focus-within:opacity-100 focus-within:pointer-events-auto"
            )
          : "sticky top-0"
      )}
    >
      <div className="mx-auto flex min-h-[72px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-8">
        <BrandLink href="/" />

        <div className="flex items-center gap-1.5 sm:gap-2">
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
