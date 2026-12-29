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
          Sign in to open your projects and start building.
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
      </section>

      <div className="relative isolate hidden min-w-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-[radial-gradient(ellipse_at_center,var(--glow),var(--panel))] p-6 lg:flex lg:items-center xl:p-8">
        <StarChart
          id="signin-sky"
          className="absolute inset-0 -z-10 size-full opacity-75"
        />
        <EditorMock compact />
      </div>
    </main>
  );
};

export default SignInFormClient;
