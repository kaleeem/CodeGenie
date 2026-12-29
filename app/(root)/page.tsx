import { IntroHero } from "@/modules/home/intro-hero";
import { ExistingHomeContent } from "@/modules/home/existing-home-content";

export default function Home() {
  return (
    <main className="bg-[var(--base)] text-[var(--ink)]">
      <IntroHero />
      <ExistingHomeContent />
    </main>
  );
}
