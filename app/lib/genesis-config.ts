export const GENESIS_ASSET_BASE = "/genesis";

export const GENESIS_ASSETS = {
  companionImage: `${GENESIS_ASSET_BASE}/genesis-companion.webp`,
  avatarImage: `${GENESIS_ASSET_BASE}/genesis-avatar.webp`,
} as const;

/**
 * Public activation remains disabled in production by default until independent
 * release gates and asset approvals pass (`NEXT_PUBLIC_GENESIS_CHATBOT_ENABLED=true`).
 */
export function isGenesisChatbotEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_GENESIS_CHATBOT_ENABLED === "true") {
    return true;
  }
  if (process.env.NEXT_PUBLIC_GENESIS_CHATBOT_ENABLED === "false") {
    return false;
  }
  return process.env.NODE_ENV === "development";
}
