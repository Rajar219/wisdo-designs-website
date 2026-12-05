"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "./navbar";
import Footer from "./footer";

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandaloneWorkspace =
    /^\/ai-tools\/[^/]+\/app(\/|$)/.test(pathname) ||
    pathname.startsWith("/ai-tools/admin");
  const isBlueOrToolsRoute =
    pathname.startsWith("/ai-tools") || pathname.startsWith("/tools");

  if (isStandaloneWorkspace) {
    return (
      <div className="relative z-10 flex flex-col min-h-[100dvh] bg-[#F8F6F0] text-[#0F172A]">
        <main className="flex-1 w-full flex flex-col">{children}</main>
      </div>
    );
  }

  return (
    <>
      {!isBlueOrToolsRoute && (
        <>
          <div className="bg-mesh" />
          <div className="glow-orb bg-emerald-200/40 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px] top-[-100px] left-[-100px] sm:left-[-200px]" />
          <div className="glow-orb bg-teal-100/40 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] lg:w-[600px] lg:h-[600px] top-[40%] right-[-50px] sm:right-[-100px]" />
        </>
      )}

      <div className="relative z-10 flex flex-col min-h-[100dvh]">
        <Navbar />
        <main className="flex-1 w-full flex flex-col">{children}</main>
        <Footer />
      </div>
    </>
  );
}
