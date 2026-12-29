import Link from "next/link";
import { CodeGenieIcon } from "@/components/codegenie/brand";
import ScrollReveal from "@/components/ScrollReveal";

export function Footer() {
  return (
    <ScrollReveal variant="fade">
      <footer className="border-t border-[var(--line)] bg-[var(--base)]">
        <div className="mx-auto flex max-w-[1152px] items-center justify-between gap-4 px-6 py-8 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-[var(--ink)]"
          >
            <CodeGenieIcon size={16} />
            <span>CodeGenie</span>
          </Link>
          <p className="text-sm text-[var(--muted-ink)]">&copy; 2026 CodeGenie</p>
        </div>
      </footer>
    </ScrollReveal>
  );
}
