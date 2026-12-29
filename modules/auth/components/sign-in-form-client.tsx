import React from "react";
import Link from "next/link";
import { ArrowLeft, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorMock, StarChart } from "@/components/codegenie/brand";
import { signIn } from "@/auth";

async function handleGoogleSignIn() {
  "use server";
  await signIn("google");
}

async function handleGithubSignIn() {
  "use server";
  await signIn("github");
}

const SignInFormClient = () => {
  return (
    <main className="mx-auto grid min-h-[calc(100svh-73px)] max-w-[1170px] items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[.8fr_1fr] lg:gap-16">
      <section className="mx-auto w-full max-w-[380px]">
        <Button variant="ghost" asChild className="-ml-3 px-3">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </Button>

        <h1 className="mt-5 text-4xl font-semibold tracking-[-.06em] sm:text-5xl">
          Welcome to CodeGenie.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--muted-ink)]">
          Sign in to open your workspace and start building.
        </p>

        <div className="mt-7 grid gap-3">
          <form action={handleGoogleSignIn}>
            <Button
              type="submit"
              variant="secondary"
              className="min-h-12 w-full"
            >
              <span aria-hidden="true" className="text-base font-bold">
                G
              </span>
              <span>Continue with Google</span>
            </Button>
          </form>

          <form action={handleGithubSignIn}>
            <Button
              type="submit"
              variant="secondary"
              className="min-h-12 w-full"
            >
              <Github className="h-4 w-4" />
              <span>Continue with GitHub</span>
            </Button>
          </form>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--muted-ink)]">
          Authenticated via NextAuth OAuth. Your projects and files are saved
          securely to your account.
        </p>
      </section>

      <div className="relative isolate hidden min-w-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-[radial-gradient(ellipse_at_center,var(--glow),var(--panel))] px-5 pb-5 pt-16 lg:block xl:px-8 xl:pb-8 xl:pt-20">
        <StarChart
          id="signin-sky"
          className="absolute inset-0 -z-10 size-full opacity-75"
        />
        <EditorMock compact />
        <p className="mt-5 text-sm text-[var(--muted-ink)]">
          Your code and preview, side by side.
        </p>
      </div>
    </main>
  );
};

export default SignInFormClient;
