"use client";

import dynamic from "next/dynamic";
import { isGenesisChatbotEnabled } from "../lib/genesis-config";

const GenesisChatbotWidget = dynamic(() => import("./GenesisChatbotWidget"), {
  ssr: false,
});

export default function GenesisChatbotGate() {
  if (!isGenesisChatbotEnabled()) {
    return null;
  }

  return <GenesisChatbotWidget />;
}
