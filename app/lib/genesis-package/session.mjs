import { createTextConversation } from "./runtime/genesis_lite_text_conversation.mjs";
import { createIntentSketch } from "./runtime/genesis_intent_sketch.mjs";
import { retrieveTopic } from "./runtime/genesis_topic_index.mjs";
import { lookupExperimentalFact } from "./runtime/genesis_experimental_facts.mjs";
import { assets } from "./local-responses.mjs";
import { model } from "./experimental/model.mjs";

export function createSession() {
  const student = createIntentSketch(model);
  return createTextConversation(assets, {
    expanded: true,
    experiment: {
      ...student,
      retrieve: retrieveTopic,
      facts: lookupExperimentalFact,
      observe() {},
    },
  });
}
