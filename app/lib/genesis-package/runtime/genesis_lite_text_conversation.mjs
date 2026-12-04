import { createLiteConversation } from "./genesis_lite_conversation.mjs";
import { asksAssistantIdentity, introduceGenesis } from "./genesis_persona.mjs";
import { createKnowledgeResponder } from "./genesis_knowledge.mjs";

const locales = ["en", "ta", "tanglish"];
const contact = /@|\+?\p{Nd}(?:[ ()-]*\p{Nd}){6,}/u;
const controls = /[\u0000-\u0008\u000e-\u001f\u007f]/u;
const roman = /\b(?:vanakkam|vanakam|enakku|engalukku|unga|enga|venum|venunga|venuma|pannanum|pannunga|panreenga|panringa|aama|ama|seri|sari|evlo|evalo|eppo|epdi|eppadi|epadi|irukka|irukkeenga|irukkinga|irukku|irukkurom|nalla|vachirukken|vechirukken|naanga|appuram|nandri|vendam|illa|pudhu|pudhusa|sell panrom|vechirukkom|theliva)\b/u;
const english = /\b(?:i (?:need|want|run|own|have|would)|we (?:need|want|run|own|have)|please|could you|can you|how (?:much|long)|what|thank you|good morning|i’m|see you)\b/u;
const request = /\b(?:need|want|looking for|build|create|design|develop|add|set up|automate|switch|replace|launch|venum|pannanum|pannunga|thevai|vaenum)\b|வேண்டும்|தேவை|உருவாக்க|அமைக்க|மாற்ற/u;
const ownBusiness = /\b(?:my|our|i run|i own|we run|we own|we sell|i have|we have|vachirukken|vechirukken|vechirukkom|enga|naanga)\b|எங்கள்|எனது|நாங்கள்|நடத்துகிறேன்|நடத்துகிறோம்/u;
const generalQuestion = /^(?:what is|who|why|where|when|how do i|how does|tell me (?:the|about)|explain|எது|என்ன|ஏன்|எப்படி)\b/u;
const serviceRules = [
    ["ecommerce", /\b(?:e[ -]?commerce|online (?:store|shop|kadai)|sell (?:online|products online)|shopping cart|storefront)\b|இணையக் கடை|ஆன்லைன் கடை|மின்னணு வணிக/u],
    ["chatbot_development", /\b(?:chat[ -]?bot|chatbt|customer support bot|whatsapp bot|virtual agent)\b|சாட்பாட்|உரையாடல் உதவியாளர்/u],
    ["business_automation", /\b(?:automation|automate|automatic reminders|workflow|automated billing)\b|தானியக்கம்|தானியங்க/u],
    ["ai_solutions", /\b(?:ai|machine learning|artificial intelligence)\b|செயற்கை நுண்ணறிவு/u],
    ["software_development", /\b(?:software|softwere|sotfware|billing system|pos|inventory system|custom app|mobile app|dashboard)\b|மென்பொருள்|கணக்குப் பதிவு|செயலி/u],
    ["web_development", /\b(?:website|webiste|websit|wesbite|web site|landing page|business site|site)\b|இணையதளம்|இணையத் தளம்|வலைத்தளம்/u],
];
const industries = [
    ["beauty", /\b(?:salon|beauty parlo[u]?r|beauty studio|spa|barbershop)\b|அழகு நிலைய/u],
    ["health", /\b(?:clinic|dental practice|dentist|physio(?:therapy)? practice)\b|மருத்துவமனை|மருத்துவ நிலைய/u],
    ["retail", /\b(?:boutique|retail|clothing|garments|craft shop|bookshop|kadai)\b|துணிக்கடை|சில்லறை|ஆடைகள்/u],
    ["food", /\b(?:bakery|restaurant|cafe|café|catering|cloud kitchen)\b|உணவக|பேக்கரி|சமையல்/u],
    ["education", /\b(?:tuition cent(?:re|er)|school|academy|training cent(?:re|er))\b|பள்ளி|பயிற்சி மைய/u],
    ["logistics", /\b(?:logistics|courier|delivery company|transport company)\b|போக்குவரத்து நிறுவனம்/u],
];
const featurePatterns = {
    booking: /\b(?:appointments?|booking|reservations?|book online)\b|முன்பதிவு/u,
    payments: /\b(?:online payments?|checkout|pay online|upi)\b|இணையக் கட்டணம்|\bpayments?\s+ஆன்லைனில்/u,
    stock: /\b(?:stock|inventory)\b|சரக்கு/u,
    orders: /\b(?:order tracking|online orders|order online)\b|ஆர்டர் கண்காணிப்பு|இணைய ஆர்டர்/u,
};
const expandedFeatures = {
    ...featurePatterns,
    orders: /\border tracking\b|ஆர்டர் கண்காணிப்பு/u,
    orderPlacement: /\b(?:online orders|order online|online ordering)\b|இணைய ஆர்டர்/u,
};
const price = /\b(?:cost|pricing|quote|quotation|budget|how much|evlo selavu|evlo kaasu)\b|விலை|செலவு|கட்டணம்/u;
const timeline = /\b(?:timeline|turnaround|how long|how soon|evlo naal|evlo neram|eppo mudiyum)\b|கால அளவு|எவ்வளவு நாள்|எத்தனை நாள்/u;
const external = /\b(?:weather|cricket|football|rice|movie|election|moon|planet|recipe|tax return|stock market|flight|train ticket|vitamin|diagnos|recipe|bitcoin)\b|வானிலை|மழை|கிரிக்கெட்|சந்திரன்|சமையல்|பங்கு சந்தை/u;
const yes = /^(?:yes|yep|yeah|sure|ok(?:ay)?|aama|ama|seri|sari|ஆம்|ஆமாம்|சரி)(?:[, ]+(?:please|adhum venum|adhuvum venum|venum|please do|that too|அதுவும் வேண்டும்))?$/u;
const no = /^(?:no|nope|not now|vendam|venaam|illa|இல்லை|வேண்டாம்|இப்போது வேண்டாம்)(?:[, ]+(?:thanks|nandri))?$/u;
const next = /^(?:what next|what now|what do you need|and then|appuram enna|aduthu enna|அடுத்து என்ன|என்ன தேவை)$/u;
const existing = /^(?:yes[, ]+)?(?:(?:(?:we|i) )?already (?:have|got) (?:one|a website|a site)|existing (?:site|website)|(?:we|i) have (?:one|a site|a website)|(?:already )?(?:website )?irukku|ஏற்கனவே (?:இணையதளம் )?உள்ளது|ஏற்கெனவே (?:இணையதளம் )?உள்ளது|ஏற்கனவே (?:இணையதளம் )?இருக்கு)$/u;
const newSite = /^(?:a )?(?:new (?:one|site|website)|from scratch|first website|pudhu(?: website)?|pudhusa(?: venum| create pannanum)?|புதிய(?: இணையதளம்)?(?: வேண்டும்)?)$/u;
const featureLabels = {
    en: { booking: "online booking", payments: "online payments", stock: "stock management", orders: "order tracking" },
    ta: { booking: "இணைய முன்பதிவு", payments: "இணையக் கட்டணம்", stock: "சரக்கு மேலாண்மை", orders: "ஆர்டர் கண்காணிப்பு" },
    tanglish: { booking: "online booking", payments: "online payment", stock: "stock management", orders: "order tracking" },
};
const orderingLabel = { en: "online ordering", ta: "இணையத்தில் ஆர்டர் செய்யும் வசதி", tanglish: "online ordering" };
const suggestions = {
    beauty: ["For a salon, a services page and a photo gallery could help customers see what you offer.",
        "அழகு நிலையத்துக்கு, சேவைகளின் பட்டியலும் படத் தொகுப்பும் வாடிக்கையாளர்களுக்கு உதவியாக இருக்கும்.",
        "Salon-ku service list-um photo gallery-um irundhaa, customers enna services irukku nu paakalaam."],
    health: ["For a clinic website, opening hours and an appointment enquiry form could be helpful.",
        "மருத்துவ நிலைய இணையதளத்தில் நேர அட்டவணையும் சந்திப்புக்கான விசாரணைப் படிவமும் உதவியாக இருக்கும்.",
        "Clinic site-la opening hours-um appointment enquiry form-um customers-ku useful-ah irukkum."],
    retail: ["For a shop, a product catalogue with clear categories could help customers browse.",
        "கடைக்கு, வகை வாரியாகப் பொருட்களைப் பார்க்கக்கூடிய பட்டியல் வாடிக்கையாளர்களுக்கு உதவும்.",
        "Kadai-ku products-ah category-wise kaattura catalogue customers-ku useful-ah irukkum."],
    food: ["A menu, opening hours and an enquiry option could be useful for your food business.",
        "உணவுப் பட்டியல், கடை திறந்திருக்கும் நேரம், விசாரணை வசதி ஆகியவை உதவியாக இருக்கும்.",
        "Menu, opening hours, enquiry option irundhaa customers-ku useful-ah irukkum."],
    education: ["Course details, class timings and an admission enquiry form could be a good start.",
        "பாட விவரங்கள், வகுப்பு நேரம், சேர்க்கை விசாரணைப் படிவம் ஆகியவற்றில் தொடங்கலாம்.",
        "Course details, class timings, admission enquiry form-la start pannalaam."],
    logistics: ["A page about delivery areas and a quote enquiry form could be useful for a logistics business.",
        "விநியோகப் பகுதிகளின் விவரங்களையும் விலை மதிப்பீட்டுக்கான விசாரணைப் படிவத்தையும் சேர்க்கலாம்.",
        "Delivery areas pathina details-um quotation enquiry form-um logistics business-ku useful-ah irukkum."],
};
const dialogue = {
    en: {
        business: "What kind of business is this, and what would you like customers to do?",
        booking: "Would you like customers to book appointments online?",
        ordering: "Would you like customers to place orders online?",
        site: "Do you already have a website, or would this be a new one?",
        note: value => `Got it — I’ve noted ${value} as a requirement.`,
        omit: value => `Understood — we’ll leave ${value} out for now.`,
        revamp: "Got it — you have an existing website. What would you most like to improve?",
        build: "Got it — this is a new website. What should visitors be able to do first?",
        work: "What’s the first task you want this to handle?",
        conversation: "What questions do customers ask most often?",
        qualify: "What’s a task you’d like AI to help with? A concrete example would help.",
        automation: "What task is your team repeating today? What should happen automatically?",
        stock: "Which items or stock movements do you want the system to track?",
        industry: "What would you like to build for your business — for example, a website, an online store, or custom software?",
        ambiguous: "Which part should we focus on first?",
        commercial: "Which project or service are you asking about?",
        privacy: "Please keep personal contact details out of this chat. You can ask for WISDO TECH’s official contact details.",
        withheld: "[Contact details hidden]",
        prefer: "Of course, we can continue in English.",
    },
    ta: {
        business: "நீங்கள் என்ன தொழில் செய்கிறீர்கள்? வாடிக்கையாளர்கள் என்ன செய்ய வேண்டும்?",
        booking: "வாடிக்கையாளர்கள் இணையத்தில் சந்திப்பை முன்பதிவு செய்ய வேண்டுமா?",
        ordering: "வாடிக்கையாளர்கள் இணையத்தில் ஆர்டர் செய்ய வேண்டுமா?",
        site: "உங்களிடம் ஏற்கெனவே இணையதளம் இருக்கிறதா, அல்லது புதிதாக உருவாக்க வேண்டுமா?",
        note: value => `சரி, ${value} தேவை என்று குறித்துக்கொண்டேன்.`,
        omit: value => `சரி, ${value} இப்போது தேவையில்லை என்று வைத்துக்கொள்வோம்.`,
        revamp: "சரி, ஏற்கெனவே இணையதளம் இருக்கிறது. அதில் எதை முதலில் மேம்படுத்த விரும்புகிறீர்கள்?",
        build: "சரி, புதிதாக இணையதளம் வேண்டும். அதைப் பார்ப்பவர்கள் முதலில் என்ன செய்ய வேண்டும்?",
        work: "இது முதலில் எந்த வேலையைச் செய்ய வேண்டும்?",
        conversation: "உங்கள் வாடிக்கையாளர்கள் அடிக்கடி கேட்கும் கேள்விகள் என்ன?",
        qualify: "எந்த வேலையில் செயற்கை நுண்ணறிவு உதவ வேண்டும்? ஒரு உதாரணம் சொல்ல முடியுமா?",
        automation: "உங்கள் குழு திரும்பத் திரும்பச் செய்யும் வேலை என்ன? அதில் எது தானாக நடக்க வேண்டும்?",
        stock: "எந்தப் பொருட்களின் சரக்கு வரவையும் செலவையும் கண்காணிக்க வேண்டும்?",
        industry: "உங்கள் தொழிலுக்கு என்ன உருவாக்க வேண்டும்? உதாரணமாக, இணையதளம், இணையக் கடை அல்லது தனிப்பயன் மென்பொருள்.",
        ambiguous: "எந்தப் பகுதியைப் பற்றி முதலில் பேசலாம்?",
        commercial: "எந்தத் திட்டத்துக்கு அல்லது சேவைக்குக் கேட்கிறீர்கள்?",
        privacy: "தனிப்பட்ட தொடர்பு விவரங்களை இங்கே பகிர வேண்டாம். WISDO TECH-ன் அதிகாரப்பூர்வ தொடர்பு விவரங்களைக் கேட்கலாம்.",
        withheld: "[தொடர்பு விவரம் மறைக்கப்பட்டது]",
        prefer: "சரி, தமிழிலேயே தொடரலாம்.",
    },
    tanglish: {
        business: "Neenga enna business panreenga? Customers enna seiyanum nu sollunga.",
        booking: "Customers online-la appointment book panna vasadhi venuma?",
        ordering: "Customers online-la order panna vasadhi venuma?",
        site: "Already website irukka, illa pudhusa create pannanuma?",
        note: value => `Seri, ${value} venum nu note panniten.`,
        omit: value => `Seri, ippo ${value} vendaam nu vechukkalaam.`,
        revamp: "Seri, already website irukku. Adhula edhai mudhalla improve pannanum?",
        build: "Seri, pudhusa website venum. Customers anga mudhalla enna seiyanum?",
        work: "Idhu mudhalla endha velaiyai seiyanum?",
        conversation: "Customers adhigama enna kelvigal kekkuraanga?",
        qualify: "Endha velaila AI help venum? Oru example solla mudiyuma?",
        automation: "Unga team endha velaiyai thirumba thirumba seiyudhu? Edhu automatic-ah nadakkanum?",
        stock: "Endha products-oda stock movement-ai track pannanum?",
        industry: "Unga business-ku enna build pannanum? Website, online store, illa custom software maadhiri.",
        ambiguous: "Edha pathi mudhalla pesalaam?",
        commercial: "Endha project-ku illa service-ku kekkureenga?",
        privacy: "Unga personal email illa phone number-ai inga share panna vendaam. WISDO TECH official contact details-ai kekkalaam.",
        withheld: "[Contact details hide panniyachu]",
        prefer: "Seri, Tanglish-la pesalaam.",
    },
};
const preferenceRequest = {
    en: /^(?:(?:please )?(?:reply|speak|continue) in english(?: please)?|english please|english la sollunga|ஆங்கிலத்தில் பேசுங்கள்)$/u,
    ta: /^(?:(?:reply|speak|continue) in tamil(?: please)?|tamil please|tamil la sollunga|தமிழில் [பசொ][\p{L}\p{M}]+)$/u,
    tanglish: /^(?:(?:reply|speak|continue) in tanglish(?: please)?|tanglish please|tanglish la sollunga|டாங்க்லிஷில் [பசொ][\p{L}\p{M}]+)$/u,
};
const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[‘’]/gu, "'")
    .trim().replace(/[.!?…]+$/u, "").replace(/\s+/gu, " ");
const greeting = /^(h+i+|he+l+o+|he+y+|hiya|howdy|good (?:morning|afternoon|evening)|vanak+am|வணக்கம்|காலை வணக்கம்|மாலை வணக்கம்)(?=$|[\s,!])/u;
const address = /^(?:(?:there|man|mate|buddy|bro|boss|sir|team|folks|da|macha|nanba|நண்பரே|சார்)(?=$|[\s,!])[,!\s]*)+/u;
const wellbeing = /^(?:how(?: are|re|'re) (?:you|u)(?: doing| today)?|how(?:'s| is) it going|how(?:'s| is) everything|what(?:'s| is) up|(?:epdi|eppadi|epadi) (?:irukka|irukkinga|irukkeenga|irukinga|irukeenga|iruka|pogudhu)|nalla iruk(?:ka|kingala|keengala)|எப்படி இருக்க(?:ீங்க|ிங்க|ீர்கள்|ிறீர்கள்|ே)?|நலமா|நல்லா இருக்கீங்களா)$/u;
const socialReply = /^(?:i(?:'m| am) (?:good|fine|well)|doing (?:good|well)|all good|nalla iruk(?:ken|en|kaen)|நன்றாக இருக்கிறேன்|நல்லா இருக்கேன்)(?:[, ]+(?:thanks|thank you|nandri))?$/u;
const closingWithThanks = /^((?:bye+|good[ -]?bye|see you(?: later)?|take care|app(?:a|u)ram pesalaam|பிறகு பேசலாம்))[,! ]+(?:thanks|thank you|nandri|நன்றி)$/u;
const socialCopy = {
    en: ["Hello, welcome! What are you working on today?", "I’m doing well, thanks for asking.", "Glad to hear it.",
        "I’m here for questions about WISDO TECH and business projects. Tell me what you’d like to build or improve."],
    ta: ["வணக்கம்! உங்கள் தொழிலுக்கு என்ன உதவி வேண்டும்?", "நன்றாக இருக்கிறேன். கேட்டதற்கு நன்றி!", "மகிழ்ச்சி!",
        "WISDO TECH சேவைகள் பற்றியோ உங்கள் தொழில் திட்டம் பற்றியோ கேட்கலாம். என்ன உருவாக்க அல்லது மேம்படுத்த விரும்புகிறீர்கள்?"],
    tanglish: ["Vanakkam! Unga business-ku enna help venum?", "Nalla irukken, kettadhukku thanks!", "Super, santhosham!",
        "WISDO TECH services pathiyo unga business project pathiyo kekkalaam. Enna build illa improve panna ninaikkireenga?"],
};
const briefService = /^(?:(?:business |company |custom |new |your )?(?:website|web site|webiste|websit|wesbite|landing page|software|softwere|sotfware|mobile app|custom app|chat[ -]?bot|chatbt|automation|ai|ai solutions?|e[ -]?commerce|online (?:store|shop|kadai)|இணையதளம்|இணையத் தளம்|வலைத்தளம்|மென்பொருள்|செயலி|ஆன்லைன் கடை|இணையக் கடை|சாட்பாட்|செயற்கை நுண்ணறிவு|தானியக்கம்))(?: (?:please|pls|details|service|services))?$/u;
const requirementContext = /\b(?:want|need|should|must|customers|clients|visitors|patients|shoppers|staff|let|accept|track|manage|option|feature|can (?:they|we)|allow|venum|vasadhi)\b|வேண்டும்|வசதி|வாடிக்கையாள|ஏற்க/u;

const expandedRoman = /\b(?:pathi|patti|sollu|sollunga|kudu|enna|aachu|aarambichanga|vera kelvi|innoru|kekkalaama|ketkalaama|yaaru|yaar)\b/u;
const expandedEnglish = /^(?:explain|define|describe|teach me about|tell me about|in (?:what|which) year|when did|who (?:was|is|owns))\b/u;
const discoursePrefix = /^(?:(?:o+k(?:ay)?|alright|right|seri|sari)\b|சரி)(?:[\s,]+)(?=(?:what(?:'s|s)?|who|when|why|how|may|can|could|price|cost|vera|innoru)\b|\p{Script=Tamil})/u;
const newQuestion = /^(?:(?:can|may|could) i ask (?:you )?(?:(?:(?:any|an) other|another|one more|a different|a) (?:question|thing|follow[ -]?up)|something else)|(?:vera|innoru|oru) (?:kelvi|question) (?:kekkalaama|ketkalaama|kekalama|ketkalama)|(?:வேறு|இன்னொரு|வேறொரு) கேள்வி(?:யைக்)? கேட்கலாமா)$/u;
const restatementLanguage = /^(?:(?:(?:can|could|would) you|please) )?(?:explain|say|repeat) (?:that|it|this) in (english|tamil|tanglish)(?: please)?$/u;
const referenceCost = /^(?:(?:how much (?:is|would|will|does) (?:it|this|that)(?: cost)?)|(?:(?:seri|sari|okay)[, ]+)?(?:adhuku|athukku|idhuku|ithukku) (?:evlo|evalo) (?:cost|selavu|aagum)(?: aagum)?|அதற்கு எவ்வளவு செலவாகும்)$/u;
const inviteQuestion = {
    en: "Of course. What would you like to ask?",
    ta: "நிச்சயமாக. உங்கள் கேள்வி என்ன?",
    tanglish: "Kandippa, unga kelvi enna?",
};
const expandedFallback = {
    en: "I can’t reliably answer that in Public Beta. I assist with WISDO TECH services, project planning, starter pricing, timelines, and official contact details — how can I help with your project?",
    ta: "Public Beta-வில் இதற்கு நம்பகமான பதில் என்னிடம் இல்லை. WISDO TECH சேவைகள், திட்ட விவரங்கள், ஆரம்ப விலை, கால அளவு மற்றும் அதிகாரப்பூர்வ தொடர்பு விவரங்களில் நான் உதவ முடியும்.",
    tanglish: "Public Beta-la idhukku reliable answer en kitta illa. WISDO TECH services, project planning, starter price, timeline, official contact details pathi help pannuven — edhu pathi pesanum?",
};

export function createTextConversation(assets, { expanded = false, experiment } = {}) {
    const guided = createLiteConversation({ assets });
    const knowledge = expanded ? createKnowledgeResponder(assets.responses, experiment?.facts) : null;
    const knownFeatures = expanded ? expandedFeatures : featurePatterns;
    const featureLabel = (key, code) => key === "orderPlacement" ? orderingLabel[code] : featureLabels[code][key];
    let language, preferred, service, industry, pending, features, modelSignal;
    function reset() {
        guided.reset();
        knowledge?.reset();
        language = "en"; preferred = null; service = null; industry = null; pending = null; features = new Set();
        guided.open();
        return introduceGenesis(language);
    }
    function setLanguage(code) {
        if (code !== null && !locales.includes(code)) throw new TypeError("Invalid language preference");
        preferred = code;
        if (code) language = code;
        guided.setLanguage(language);
        return { text: dialogue[language].prefer, language, route: "language" };
    }
    function result(text, route, mixed = false) { return { text, language, route, mixed }; }
    function suggest(sector) {
        const text = suggestions[sector]?.[locales.indexOf(language)];
        return text ? text + " " : "";
    }
    function follow() {
        const words = dialogue[language];
        switch (pending) {
        case "business": return words.business;
        case "booking": return words.booking;
        case "ordering": return words.ordering;
        case "site": return words.site;
        case "improve": return words.revamp;
        case "new": return words.build;
        }
        if (!service) return words.industry;
        if (service === "software_development" && features.has("stock")) return words.stock;
        if (service === "chatbot_development") return words.conversation;
        if (service === "ai_solutions") return words.qualify;
        if (service === "business_automation") return words.automation;
        return words.work;
    }
    function establish(intent, sector) {
        if (service !== intent) {
            features.clear();
            pending = null;
        }
        service = intent;
        if (sector) industry = sector;
        guided.act(intent);
    }
    function websiteNext() {
        if (!industry) pending = "business";
        else if (["beauty", "health"].includes(industry) && !features.has("booking")) pending = "booking";
        else if (service === "ecommerce" && !features.has(expanded ? "orderPlacement" : "orders")) pending = "ordering";
        else pending = "site";
        return follow();
    }
    reset();
    const session = {
        reset, setLanguage, open: () => introduceGenesis(language),
        reply(input) {
            if (typeof input !== "string" || input.length > 1024 || !normalize(input) || controls.test(input))
                throw new TypeError("Invalid message");
            const text = normalize(input);
            const restatement = expanded && restatementLanguage.exec(text);
            if (restatement) {
                const code = {english: "en", tamil: "ta", tanglish: "tanglish"}[restatement[1]];
                const view = setLanguage(code);
                const fact = knowledge.restate(code);
                return fact ? {...view, text: view.text + " " + fact} : view;
            }
            const explicit = locales.find(code => preferenceRequest[code].test(text));
            if (explicit) return setLanguage(explicit);
            const hello = greeting.exec(text);
            const greetingContent = hello ? text.slice(hello[0].length).replace(/^[,!\s]+/u, "").replace(address, "") : text;
            const content = expanded ? greetingContent.replace(discoursePrefix, "") : greetingContent;
            const social = wellbeing.test(content) ? 1 : socialReply.test(content) ? 2 : hello && !content ? 0 : -1;
            const tamil = /\p{Script=Tamil}/u.test(content);
            const tanglish = roman.test(content) || (expanded && (expandedRoman.test(content) || referenceCost.test(content) && /\b(?:evlo|evalo)\b/u.test(content)));
            const mixed = (tamil && /[a-z]{2,}/u.test(content)) || (tanglish && english.test(content));
            if (!preferred) language = tamil ? "ta" : tanglish ? "tanglish"
                : english.test(content) || (expanded && expandedEnglish.test(content)) ? "en" : language;
            if (!preferred && hello && !content) {
                if (/\p{Script=Tamil}/u.test(hello[0])) language = "ta";
                else if (roman.test(hello[0])) language = "tanglish";
            }
            guided.setLanguage(language);
            const words = dialogue[language];
            if (contact.test(text)) return { ...result(words.privacy, "privacy", mixed), customerText: words.withheld };
            modelSignal = experiment?.score(content);
            if (expanded && newQuestion.test(content)) return result(inviteQuestion[language], "social", mixed);
            const socialWords = socialCopy[language];
            const fallback = () => result(expanded ? expandedFallback[language] : socialWords[3], "unknown_fallback", mixed);
            if (asksAssistantIdentity.test(content)) return introduceGenesis(language);
            if (expanded && referenceCost.test(content)) {
                if (!service || ["general_knowledge", "math"].includes(knowledge.focus()))
                    return result(words.commercial, "clarification", mixed);
                const pricing = service === "web_development" ? "company_base_pricing" : "pricing";
                return result(knowledge.rememberResponse(pricing, "commercial", language), "commercial", mixed);
            }
            const hint = modelSignal && modelSignal.confidence >= .47 && modelSignal.margin >= .08
                ? { intent: modelSignal.intent, record: experiment?.retrieve?.(content, modelSignal.intent) } : null;
            const informed = knowledge?.answer(content, language, hint);
            if (informed) return { ...informed, mixed };
            if (external.test(content)) return fallback();
            if (social === 0) {
                const known = guided.reply(input);
                if (known.route === "greeting") return { ...known, mixed };
            }
            if (social >= 0) return result(socialWords[social] + (service ? " " + follow() : ""), "social", mixed);
            if (next.test(content)) return result(follow(), "follow_up", mixed);
            if ((yes.test(content) || no.test(content)) && service) {
                if (pending === "booking" || pending === "ordering") {
                    const selected = pending === "booking" ? "booking" : expanded ? "orderPlacement" : "orders";
                    const accepted = yes.test(content);
                    if (accepted) features.add(selected);
                    pending = "site";
                    return result((accepted ? words.note : words.omit)(featureLabel(selected, language)) + " " + follow(), "requirement", mixed);
                }
                return result(follow(), "clarification", mixed);
            }
            if (["site", "improve", "new"].includes(pending) && (existing.test(content) || newSite.test(content))) {
                pending = existing.test(content) ? "improve" : "new";
                return result(follow(), "requirement", mixed);
            }

            const topic = industries.find(([, pattern]) => pattern.test(content))?.[0];
            const matches = serviceRules.filter(([, pattern]) => pattern.test(content)).map(([intent]) => intent);
            const intent = matches[0];
            const requested = request.test(content);
            const priceText = content.replace(/இணையக் கட்டணம்/gu, "");
            const commercial = [price.test(priceText) && "pricing", timeline.test(content) && "project_timeline"].filter(Boolean);
            const specified = Object.keys(knownFeatures).filter(key => knownFeatures[key].test(content));
            // Reuse the verified social and contact responses for shared routes.
            if (!intent && !topic && !commercial.length && !specified.length) {
                const closing = closingWithThanks.exec(content);
                const view = guided.reply(closing ? closing[1].replace("appuram", "apparam") : input);
                if (view.route !== "unknown_fallback") return { ...view, mixed };
            }
            if (generalQuestion.test(content) && !commercial.length && !requested) return fallback();

            if (service && (!intent || intent === service) && !commercial.length && specified.length
                && (requested || requirementContext.test(content)) && !generalQuestion.test(content)) {
                for (const key of specified) features.add(key);
                if (pending === "booking" || pending === "ordering") pending = "site";
                return result(words.note(specified.map(key => featureLabel(key, language)).join(", ")) + " " + follow(), "requirement", mixed);
            }
            if (intent && (requested || briefService.test(content) || (ownBusiness.test(content) && topic) || (service === intent && commercial.length))) {
                establish(intent, topic);
                for (const key of specified) features.add(key);
                const website = service === "web_development" || service === "ecommerce";
                const response = assets.responses[service][language];
                if (commercial.length) return result([response, ...commercial.map(key => assets.responses[key][language])].join("\n\n"), "commercial", mixed);
                const note = specified.length ? words.note(specified.map(key => featureLabel(key, language)).join(", ")) + " " : "";
                return result(response + " " + note + (website ? suggest(industry) + websiteNext() : follow()), "service", mixed);
            }
            if (topic && (ownBusiness.test(content) || (pending === "business" && !generalQuestion.test(content)))) {
                industry = topic;
                if (service === "web_development" || service === "ecommerce")
                    return result(suggest(industry) + websiteNext(), "requirement", mixed);
                return result(words.industry, "clarification", mixed);
            }
            if (commercial.length) {
                // Pricing words inside long unrelated questions do not inherit a project by default.
                const lowContext = /^(?:pricing|timeline|cost|price|quote|budget|how much(?: (?:will|would|does) (?:it|that|this) cost)?|how long(?: (?:will|would|does) (?:it|that|this) take)?|what is (?:the |your )?(?:cost|price|turnaround|timeline)|evlo (?:cost|selavu|kaasu|naal|neram)(?: aagum)?|eppo mudiyum|விலை என்ன|விலை மதிப்பீடு வேண்டும்|கால அளவு என்ன|எவ்வளவு (?:செலவாகும்|நேரம் ஆகும்)|எத்தனை நாள் ஆகும்)$/u;
                const clauses = content.split(/\s*(?:[?;]+|\s+(?:and|also|appuram|மற்றும்)\s+)\s*/u).filter(Boolean);
                const safe = !!intent || clauses.every(part => lowContext.test(part));
                if (!safe) return fallback();
                if (!service && intent) establish(intent, topic);
                return result(service ? commercial.map(key => assets.responses[key][language]).join("\n\n") : words.commercial,
                    service ? "commercial" : "clarification", mixed);
            }
            return fallback();
        },
    };
    if (!experiment) return session;
    return {
        ...session,
        reply(input) {
            modelSignal = null;
            const view = session.reply(input);
            const sources = view.sources ?? [];
            experiment.observe({
                language: view.language, modelIntent: modelSignal?.intent ?? null,
                questionType: sources.includes("company_ownership_unavailable") ? "ownership" : view.route,
                entities: sources.includes("company_ownership_unavailable") ? ["WISDO TECH", "ownership"] : [],
                context: { service: service ?? null, pending: pending ?? null },
                sources, confidence: modelSignal?.confidence ?? null, route: view.route,
                modelVersion: experiment.version, modelAssisted: view.modelAssisted === true,
                answers: view.answerParts ?? [{ route: view.route, source: null,
                    component: view.route === "privacy" ? "privacy_guard" : "dialogue" }],
            });
            return view;
        },
    };
}
