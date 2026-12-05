"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { isGenesisChatbotEnabled } from "../lib/genesis-config";

const GenesisChatbotWidget = dynamic(() => import("./GenesisChatbotWidget"), {
  ssr: false,
});

export default function GenesisChatbotGate() {
  const pathname = usePathname();
  const isToolsOrAiPlatform =
    pathname.startsWith("/tools") || pathname.startsWith("/ai-tools");

  if (!isGenesisChatbotEnabled() || isToolsOrAiPlatform) {
    return null;
  }

  return <GenesisChatbotWidget />;
}
