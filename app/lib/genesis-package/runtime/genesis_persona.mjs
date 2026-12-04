export const GENESIS_PERSONA = Object.freeze({
    company: "WISDO TECH",
    header: "WISDO AI",
    assistant: "GENESIS AI",
    character: "GENESIS",
});

const introductions = Object.freeze({
    en: "Hello! I’m GENESIS, your AI assistant from WISDO. How can I help you today?",
    ta: "வணக்கம்! நான் GENESIS, WISDO-வின் AI உதவியாளர். இன்று உங்களுக்கு எப்படி உதவலாம்?",
    tanglish: "Vanakkam! Naan GENESIS, WISDO-oda AI assistant. Innaikku ungalukku enna help venum?",
});

export const asksAssistantIdentity = /^(?:who are you|what(?:'s| is) your name|introduce yourself|neenga yaaru|unga pe(?:ru|yar) enna|நீங்கள் யார்|உங்கள் பெயர் என்ன)$/u;
export function introduceGenesis(language) {
    return { text: introductions[language], language, route: "greeting" };
}
