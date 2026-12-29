import Link from "next/link";
import { Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--base)]">
      <div className="mx-auto flex max-w-[1112px] flex-col items-center justify-between gap-4 px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left">
        <p className="text-sm text-[var(--muted-ink)]">
          &copy; {new Date().getFullYear()} CodeGenie. Browser IDE powered by
          WebContainers, Monaco, and Gemini.
        </p>

        <Link
          href="https://github.com/kaleeem/CodeGenie"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="CodeGenie on GitHub"
          className="inline-flex items-center gap-2 text-sm text-[var(--muted-ink)] hover:text-[var(--ink)] transition-colors"
        >
          <Github className="h-4 w-4" />
          <span>GitHub</span>
        </Link>
      </div>
    </footer>
  );
}
