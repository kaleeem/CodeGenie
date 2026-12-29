import { Footer } from "@/modules/home/footer";
import { Header } from "@/modules/home/header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s | CodeGenie",
    default: "CodeGenie — From idea to code",
  },
};

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--base)] text-[var(--ink)]">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
