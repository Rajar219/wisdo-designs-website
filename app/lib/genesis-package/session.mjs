import { createTextConversation } from "./runtime/genesis_lite_text_conversation.mjs";
import { assets } from "./local-responses.mjs";

export function createSession() {
  return createTextConversation(assets, { expanded: true });
}
