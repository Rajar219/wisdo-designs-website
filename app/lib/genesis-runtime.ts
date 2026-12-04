import { isGenesisChatbotEnabled, GENESIS_ASSETS } from "./genesis-config";

export type GenesisLanguage = "en" | "ta" | "tanglish";

export interface GenesisReply {
  text: string;
  language: GenesisLanguage;
  route: string;
  mixed?: boolean;
  customerText?: string;
}

export interface GenesisSession {
  open: () => GenesisReply;
  reset: () => GenesisReply;
  setLanguage: (code: GenesisLanguage | null) => GenesisReply;
  reply: (input: string) => GenesisReply;
}

interface RawGenesisReply {
  text: string;
  language?: string;
  route: string;
  mixed?: boolean;
  customerText?: string;
}

export { GENESIS_ASSETS, isGenesisChatbotEnabled };

let sessionModulePromise: Promise<{
  createSession: () => {
    open: () => RawGenesisReply;
    reset: () => RawGenesisReply;
    setLanguage: (code: GenesisLanguage | null) => RawGenesisReply;
    reply: (input: string) => RawGenesisReply;
  };
}> | null = null;

function normalizeLanguage(code?: string): GenesisLanguage {
  if (code === "ta" || code === "tanglish" || code === "en") {
    return code;
  }
  return "en";
}

function normalizeReply(raw: RawGenesisReply): GenesisReply {
  return {
    text: raw.text,
    language: normalizeLanguage(raw.language),
    route: raw.route,
    mixed: raw.mixed,
    customerText: raw.customerText,
  };
}

/**
 * Lazily loads the self-contained GENESIS Lite browser runtime so zero
 * inference code or quantized model bytes load until first chat interaction.
 */
export async function createGenesisRuntimeSession(): Promise<GenesisSession> {
  if (!isGenesisChatbotEnabled()) {
    throw new Error("GENESIS AI is currently disabled.");
  }

  const pending =
    sessionModulePromise ??
    (sessionModulePromise = import("./genesis-package/session.mjs"));

  try {
    const mod = await pending;
    const rawSession = mod.createSession();
    return {
      open: () => normalizeReply(rawSession.open()),
      reset: () => normalizeReply(rawSession.reset()),
      setLanguage: (code) => normalizeReply(rawSession.setLanguage(code)),
      reply: (input) => normalizeReply(rawSession.reply(input)),
    };
  } catch (error) {
    sessionModulePromise = null;
    throw error;
  }
}
