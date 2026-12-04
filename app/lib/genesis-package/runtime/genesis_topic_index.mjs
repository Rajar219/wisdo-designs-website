// Experimental retrieval descriptors. Scores only select existing reviewed records.
const entries = [
    ["knowledge", "local_fact_cards/0", ["photosynthesis", "how plants make food", "plants make sugar", "ஒளிச்சேர்க்கை"]],
    ["knowledge", "local_fact_cards/1", ["artificial intelligence", "artificial intelligence basics", "செயற்கை நுண்ணறிவு"]],
    ["knowledge", "local_fact_cards/2", ["database", "database concepts", "sql", "structured query language", "தரவுத்தளம்"]],
    ["knowledge", "local_fact_cards/3", ["multi factor authentication", "two factor authentication", "mfa", "2fa", "second sign in factor", "இரு காரணி அங்கீகாரம்"]],
    ["knowledge", "local_fact_cards/4", ["responsive web design", "responsive design", "layout for different screen sizes"]],
    ["knowledge", "local_fact_cards/5", ["capital of india", "india capital city", "இந்தியாவின் தலைநகரம்"]],
    ["knowledge", "local_fact_cards/6", ["water cycle", "evaporation and condensation", "water moves around the earth", "நீர்ச் சுழற்சி"]],
    ["knowledge", "local_fact_cards/7", ["spaced repetition", "spaced practice", "revision at intervals", "இடைவெளி விட்டுப் படித்தல்"]],
    ["knowledge", "local_fact_cards/8", ["version control", "source control", "file revision history", "பதிப்புக் கட்டுப்பாடு"]],
    ["knowledge", "local_fact_cards/9", ["turnaround time", "வேலை முடியும் காலம்"]],
    ["knowledge", "local_fact_cards/10", ["python", "python basics", "python programming language", "பைத்தான்"]],
    ["knowledge", "local_fact_cards/11", ["gravity", "gravitational pull", "புவியீர்ப்பு"]],
    ["knowledge", "local_fact_cards/12", ["backup", "backups", "backup copy", "data recovery copy", "காப்புப்பிரதி"]],
    ["knowledge", "local_fact_cards/13", ["latency and throughput", "throughput versus latency", "தாமதம் பரிமாற்ற அளவு"]],
    ["knowledge", "local_fact_cards/14", ["api", "application programming interface", "பயன்பாட்டு நிரலாக்க இடைமுகம்"]],
    ["company", "company_services", ["services you provide", "what your team offers", "service offerings", "ungaloda services"]],
    ["company", "portfolio", ["completed projects", "finished project examples", "portfolio examples", "முந்தைய திட்டங்கள்"]],
    ["company", "company_stack", ["web technology stack", "backend frameworks", "frontend tools your team uses"]],
    ["commercial", "contact", ["official business contact", "project enquiry number", "ways to reach your team", "அதிகாரப்பூர்வ தொடர்பு"]],
];
const stop = new Set(["the", "a", "an", "about", "of", "is", "me", "can", "could", "you", "please",
    "basics", "explain", "teach", "meaning", "what", "define", "quick", "intro", "introduction", "simple"]);

const words = value => value.normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const useful = value => words(value).filter(word => !stop.has(word));
const unsafeContext = /\b(?:latest|live|today|guarantee|promise|invest|password reset|my account)\b|இன்றைய|உறுதி/u;

function oneEdit(left, right) {
    if (Math.abs(left.length - right.length) > 1) return false;
    if (left.length > right.length) return oneEdit(right, left);
    let i = 0, j = 0, edits = 0;
    while (i < left.length && j < right.length) {
        if (left[i] === right[j]) { i++; j++; continue; }
        if (++edits > 1) return false;
        if (left.length === right.length) i++;
        j++;
    }
    return edits + Number(j < right.length) === 1;
}

export function retrieveTopic(input, intent) {
    if (unsafeContext.test(input)) return null;
    const query = useful(input);
    if (!query.length || query.length > 12) return null;
    const scores = new Map();
    for (const [route, key, aliases] of entries) {
        if (route !== intent) continue;
        for (const alias of aliases) {
            const terms = useful(alias);
            const exact = terms.filter(term => query.includes(term)).length;
            let score = 0;
            if (exact === terms.length && (terms.length > 1 || query.length <= 3))
                score = terms.length + exact / query.length;
            else if (intent === "knowledge" && terms.length === 1 && query.length === 1 &&
                /^[a-z]{6,}$/.test(terms[0]) && /^[a-z]{6,}$/.test(query[0]) && oneEdit(terms[0], query[0])) score = 1;
            if (score > (scores.get(key) ?? 0)) scores.set(key, score);
        }
    }
    const ranked = [...scores].sort((a, b) => b[1] - a[1]);
    if (!ranked.length || (ranked[1] && ranked[0][1] - ranked[1][1] < .4)) return null;
    return ranked[0][0];
}
