// Reviewed factual summaries. Model scores select topics, never factual text.
const verified = "2026-12-04";
export const factRecords = [
    { id: "india_president", category: "civics", source: "https://www.presidentofindia.gov.in/about-presidents-secretariat",
        verified, refreshBy: "2026-12-12", terms: [["india", "indian", "இந்தியா", "இந்திய", "இந்தியாவின்"], ["president", "குடியரசுத்தலைவர்", "குடியரசுத் தலைவர்"]],
        en: "The official President of India website listed Droupadi Murmu as president when verified on 4 December 2026.",
        ta: "4 டிசம்பர் 2026 அன்று சரிபார்த்தபோது, இந்தியக் குடியரசுத் தலைவராக திரௌபதி முர்முவை அதிகாரப்பூர்வ இணையதளம் குறிப்பிட்டது.",
        tanglish: "4 December 2026-la verify pannappo, India-oda President Droupadi Murmu nu official website-la irundhudhu." },
    { id: "india_first_president", category: "Indian history", source: "https://www.presidentofindia.gov.in/dr-rajendra-prasad-served-profile",
        verified, terms: [["india", "indian", "இந்தியா", "இந்திய", "இந்தியாவின்"], ["president", "குடியரசுத் தலைவர்"], ["first", "முதல்", "mudhal"]],
        en: "Dr. Rajendra Prasad was India’s first president. He served from 1950 to 1962.",
        ta: "டாக்டர் ராஜேந்திர பிரசாத் இந்தியாவின் முதல் குடியரசுத் தலைவர். அவர் 1950 முதல் 1962 வரை பதவியில் இருந்தார்.",
        tanglish: "India-oda mudhal President Dr. Rajendra Prasad. Avar 1950-lendhu 1962 varaikkum andha post-la irundhaar." },
    { id: "moon_satellite", category: "space science", source: "https://science.nasa.gov/moon/facts/", verified,
        terms: [["moon", "நிலவு", "சந்திரன்", "nilavu"], ["satellite", "செயற்கைக்கோள்", "துணைக்கோள்", "துணைக்கோளா"]],
        en: "The Moon is Earth’s only natural satellite. A natural satellite orbits another body without having been placed there by people.",
        ta: "நிலவு பூமியின் ஒரே இயற்கைத் துணைக்கோள். மனிதர்களால் நிலைநிறுத்தப்படாமல் மற்றொரு வான்பொருளைச் சுற்றி வருவது இயற்கைத் துணைக்கோள்.",
        tanglish: "Nilavu Earth-oda ore natural satellite. Manushanga anuppaama, innoru space body-ai suthi varradhu natural satellite." },
    { id: "dns", category: "computing", source: "https://www.icann.org/resources/pages/what-2012-02-25-en", verified,
        terms: [["dns", "domain name system", "களப்பெயர் அமைப்பு"]],
        en: "DNS, or the Domain Name System, lets software look up records for domain names, including the IP addresses needed to reach a website.",
        ta: "DNS என்பது களப்பெயர் அமைப்பு. ஒரு இணையதளத்தை அணுக வேண்டிய IP முகவரி போன்ற பதிவுகளைக் களப்பெயரை வைத்து தேட உதவுகிறது.",
        tanglish: "DNS-na Domain Name System. Website-oda domain name vechu adhai reach panna thevaiyaana IP address maadhiri records-ai lookup pannalaam." },
    { id: "compound_interest", category: "finance fundamentals", source: "https://www.investor.gov/introduction-investing/investing-basics/glossary/compound-interest", verified,
        terms: [["compound interest", "interest on interest", "கூட்டு வட்டி"]],
        en: "Compound interest is calculated on the initial amount and on interest that has already accumulated.",
        ta: "அசல் தொகைக்கும், ஏற்கெனவே சேர்ந்த வட்டிக்கும் சேர்த்துக் கணக்கிடப்படுவது கூட்டு வட்டி.",
        tanglish: "Compound interest-na original amount mela mattum illaama, already serndha interest melayum interest calculate pannradhu." },
    { id: "condensation", category: "everyday science", source: "https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle", verified,
        terms: [["condensation", "water droplets on cold glass", "நீராவி திரவமாக", "நீராவி திரவமாதல்"]],
        en: "Condensation happens when water vapor changes into liquid water. For example, air near a cold glass can cool enough for droplets to form on the outside.",
        ta: "நீராவி திரவ நீராக மாறுவது திரவமாதல். குளிர்ந்த கண்ணாடிக் குவளைக்கு அருகிலுள்ள காற்று குளிரும்போது அதன் வெளிப்புறத்தில் நீர்த்துளிகள் உருவாகலாம்.",
        tanglish: "Water vapor liquid water-ah maaruradhu condensation. Cold glass pakkathula air cool aagumbodhu glass velila water droplets form aagalam." },
];

const order = ["en", "ta", "tanglish"];
const tokenize = text => text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const question = /\b(?:what|who|how|explain|meaning|define|yaaru|yaar|enna|sollu|epdi)\b|என்ன|யார்|எப்படி|விளக்க|[\p{Script=Tamil}][ா]$/u;
const historic = /\b(?:first|former|previous|history|elect|elected|election|powers|role|contact|address|mudhal)\b|முதல்|முன்னாள்|தேர்தல்/u;
const unsafe = /\b(?:buy|sell|predict|forecast|today's rate|investment advice|hack|exploit)\b/u;
function matchesWord(actual, expected) {
    return actual === expected || (/^[a-z]{6,}$/.test(expected) &&
        actual.length === expected.length - 1 && [...expected].some((_, i) => expected.slice(0, i) + expected.slice(i + 1) === actual));
}
function includesAlias(input, alias) {
    const terms = tokenize(alias);
    return input.some((_, start) => terms.every((term, offset) => matchesWord(input[start + offset] ?? "", term)));
}

export function lookupExperimentalFact(text, language, intent, today = new Date().toISOString().slice(0, 10)) {
    const input = tokenize(text);
    if (!input.length || input.length > 24 || unsafe.test(text)) return null;
    const matching = factRecords.filter(record => (!record.refreshBy || !historic.test(text))
        && record.terms.every(group => group.some(alias => includesAlias(input, alias))));
    if (matching.length !== 1) return null;
    const record = matching[0];
    const explicit = question.test(text);
    if (record.refreshBy && (!explicit || historic.test(text))) return null;
    // Explicit supported questions can use an exact entity lookup. Short fragments need model agreement.
    if (!explicit && intent !== "knowledge") return null;
    const stale = record.refreshBy && (today < record.verified || today >= record.refreshBy);
    const translations = Object.fromEntries(order.map(code => {
        const recent = { en: "I don’t have a fresh verified update for this office. Check the official source.",
            ta: "இந்தப் பதவிக்கான புதிய சரிபார்க்கப்பட்ட தகவல் என்னிடம் இல்லை. அதிகாரப்பூர்வ மூலத்தைப் பாருங்கள்.",
            tanglish: "Indha post-ku fresh verified update en kitta illa. Official source-ai paarunga." };
        return [code, (stale ? recent[code] : record[code]) + "\nSource: " + record.source];
    }));
    return { route: stale ? "knowledge_unavailable" : "general_knowledge", text: translations[language], translations,
        source: "reviewed_facts/" + record.id, modelAssisted: !explicit, expires: stale ? null : record.refreshBy };
}
