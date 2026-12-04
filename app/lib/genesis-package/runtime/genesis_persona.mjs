export const GENESIS_PERSONA = Object.freeze({
    company: "WISDO TECH",
    header: "GENESIS AI",
    badge: "Public Beta",
    assistant: "GENESIS AI",
    character: "GENESIS",
});

const introductions = Object.freeze({
    en: "Hello! I’m GENESIS AI (Public Beta) from WISDO TECH. I can help with our services, project scoping, starter pricing, timelines, and official contact details in English, Tamil, or Tanglish. I don’t perform live web searches or store personal details.",
    ta: "வணக்கம்! நான் WISDO TECH-ன் GENESIS AI (Public Beta). எங்கள் சேவைகள், திட்டத் தேவைகள், ஆரம்ப விலை, கால அளவு மற்றும் அதிகாரப்பூர்வ தொடர்பு விவரங்களுக்கு ஆங்கிலம், தமிழ் அல்லது Tanglish-ல் உதவ முடியும். நேரலை இணையத் தேடல் இதில் இல்லை.",
    tanglish: "Vanakkam! Naan WISDO TECH-oda GENESIS AI (Public Beta). Enga services, project planning, starter price, timeline, official contact pathi English, Tamil illa Tanglish-la help pannuven. Live web search illa, personal details inga save aagadhu.",
});

export const asksAssistantIdentity = /^(?:who are you|what(?:'s| is) your name|introduce yourself|neenga yaaru|unga pe(?:ru|yar) enna|நீங்கள் யார்|உங்கள் பெயர் என்ன)$/u;
export function introduceGenesis(language) {
    return { text: introductions[language], language, route: "greeting" };
}
