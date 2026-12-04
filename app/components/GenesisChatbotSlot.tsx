import { isGenesisChatbotEnabled } from "../lib/genesis-config";

export default async function GenesisChatbotSlot() {
  if (!isGenesisChatbotEnabled()) {
    return null;
  }

  const { default: GenesisChatbotGate } = await import("./GenesisChatbotGate");
  return <GenesisChatbotGate />;
}
