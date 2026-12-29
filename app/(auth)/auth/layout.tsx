import React from "react";
import { Header } from "@/modules/home/header";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--base)] text-[var(--ink)]">
      <Header />
      <div className="flex-1">{children}</div>
    </div>
  );
};

export default AuthLayout;
