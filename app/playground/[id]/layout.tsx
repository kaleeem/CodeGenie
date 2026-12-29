import React from "react";

export default function PlaygroundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--base)] text-[var(--ink)]">
      {children}
    </div>
  );
}
