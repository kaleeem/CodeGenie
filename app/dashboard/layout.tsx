import DesertBackdrop from "@/components/DesertBackdrop";
import { Header } from "@/modules/home/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[var(--ink)]">
      <DesertBackdrop />
      <Header />
      <div className="flex-1">{children}</div>
    </div>
  );
}
