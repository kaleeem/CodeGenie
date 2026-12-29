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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hasDesertBackdrop =
    pathname === "/" || pathname.startsWith("/dashboard");
  const isProjects =
    pathname.startsWith("/dashboard") || pathname.startsWith("/playground");
  const isSignIn = pathname.startsWith("/auth/sign-in");

  return (
    <header
      className={cn(
        "sticky top-0 z-30 w-full transition-all duration-300",
        scrolled
          ? hasDesertBackdrop
            ? "border-b border-slate-900/[0.08] bg-[#7dbbf5]/80 backdrop-blur-md dark:border-white/[0.07] dark:bg-black/65"
            : "border-b border-[var(--line)] bg-[var(--base)]/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1152px] items-center justify-between gap-4 px-6 sm:px-8">
        <BrandLink href="/" />

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            aria-current={isProjects ? "page" : undefined}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-900/80 transition-colors hover:bg-slate-950/[0.06] hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white",
              isProjects &&
                "bg-slate-950/[0.06] text-slate-950 dark:bg-white/[0.08] dark:text-white"
            )}
          >
            Projects
          </Link>

          <span
            aria-hidden="true"
            className="h-4 w-px bg-slate-950/15 dark:bg-white/10"
          />

          <ThemeToggle className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-950/12 bg-white/35 text-slate-900 transition-all hover:bg-white/60 active:scale-95 dark:border-white/12 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25 dark:hover:bg-white/[0.09] dark:hover:text-white" />

          {user ? (
            <UserButton />
          ) : (
            !isSignIn && (
              <Button
                variant="secondary"
                size="sm"
                asChild
                className="h-8 rounded-full px-3"
              >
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
