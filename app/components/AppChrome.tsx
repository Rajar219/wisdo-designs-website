"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "./navbar";
import Footer from "./footer";

const STANDALONE_WORKSPACE_PREFIXES = [
  "/ai-tools/business-doctor/app",
  "/ai-tools/profit-intelligence/app",
];

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandaloneWorkspace = STANDALONE_WORKSPACE_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isStandaloneWorkspace) {
    return (
      <div className="relative z-10 flex flex-col min-h-[100dvh] bg-[#FAFAF8] text-[#111311]">
        <main className="flex-1 w-full flex flex-col">{children}</main>
      </div>
    );
  }

  return (
    <>
      <div className="bg-mesh" />
      <div className="glow-orb bg-emerald-200/40 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px] top-[-100px] left-[-100px] sm:left-[-200px]" />
      <div className="glow-orb bg-teal-100/40 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] lg:w-[600px] lg:h-[600px] top-[40%] right-[-50px] sm:right-[-100px]" />

      <div className="relative z-10 flex flex-col min-h-[100dvh]">
        <Navbar />
        <main className="flex-1 w-full flex flex-col">{children}</main>
        <Footer />
      </div>
    </>
  );
}
