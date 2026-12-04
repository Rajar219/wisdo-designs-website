// Small, offline fact cards. A card is selected by topic and question form.
const cards = [
    [/\b(?:photosynthesis)\b|ஒளிச்சேர்க்கை/u, [
        "Photosynthesis is how plants use light energy to make sugars from water and carbon dioxide. Oxygen is released in the process.",
        "ஒளிச்சேர்க்கையில் தாவரங்கள் ஒளியின் ஆற்றலைப் பயன்படுத்தி நீரிலிருந்தும் கார்பன் டையாக்சைடிலிருந்தும் சர்க்கரையை உருவாக்குகின்றன. அப்போது ஆக்சிஜன் வெளிப்படுகிறது.",
        "Photosynthesis-la plants sunlight energy use panni water-um carbon dioxide-um vechu sugar thayaarikkum. Appo oxygen veliyerum.",
    ]],
    [/\b(?:artificial intelligence|ai)\b|செயற்கை நுண்ணறிவு/u, [
        "Artificial intelligence is a field of computing that builds systems for tasks such as recognizing patterns, understanding language, or making predictions.",
        "முறைமைகளைக் கண்டறிதல், மொழியைப் புரிந்துகொள்ளுதல், கணிப்புகளைச் செய்தல் போன்ற பணிகளுக்கான கணினி அமைப்புகளை உருவாக்கும் துறை செயற்கை நுண்ணறிவு.",
        "AI-na patterns identify panna, language purinjukka, prediction seiya computer systems-ai uruvaakkura thurai.",
    ]],
    [/\b(?:databases?|sql)\b|தரவுத்தளம்/u, [
        "A database organizes information so it can be stored, searched and updated. SQL is a language for working with many relational databases.",
        "தரவுத்தளம் தகவல்களைச் சேமிக்கவும் தேடவும் புதுப்பிக்கவும் உதவுகிறது. பல தொடர்பியல் தரவுத்தளங்களில் SQL மொழியைப் பயன்படுத்தலாம்.",
        "Database-la information-ai organised-ah store, search, update pannalaam. Neraya relational databases-la SQL use pannuvaanga.",
    ]],
    [/\b(?:multi[ -]factor authentication|mfa|two[ -]factor authentication|2fa)\b|இரு காரணி அங்கீகாரம்/u, [
        "Multi-factor authentication requires more than one type of proof to sign in, such as a password and a security key.",
        "பல காரணி அங்கீகாரத்தில் உள்நுழையக் கடவுச்சொல், பாதுகாப்புச் சாவி போன்ற ஒன்றுக்கு மேற்பட்ட வகைச் சான்றுகள் தேவை.",
        "MFA-la sign in panna password-oda security key maadhiri vera oru vagai proof-um venum.",
    ]],
    [/\b(?:responsive (?:web design|website)|responsive design)\b|திரைக்கு ஏற்ற இணைய வடிவமைப்பு/u, [
        "Responsive web design adapts the page layout to different screen sizes so it stays usable on phones, tablets and computers.",
        "திரைக்கு ஏற்ற இணைய வடிவமைப்பு, கைபேசி முதல் கணினி வரை வெவ்வேறு திரை அளவுகளுக்கு ஏற்ப பக்க அமைப்பை மாற்றுகிறது.",
        "Responsive design-na phone, tablet, computer screen size-ku etha maadhiri website layout adjust aaguradhu.",
    ]],
    [/\b(?:capital of india|india(?:'s)? capital|india capital)\b|இந்தியாவின் தலைநகர/u, [
        "The capital of India is New Delhi.", "இந்தியாவின் தலைநகரம் புதுதில்லி.", "India-oda capital New Delhi.",
    ]],
    [/\b(?:water cycle)\b|நீர்ச் சுழற்சி/u, [
        "In the water cycle, water evaporates, condenses into clouds, and returns to the surface as precipitation.",
        "நீர்ச் சுழற்சியில் நீர் ஆவியாகி, மேகமாகத் திரண்டு, மழை போன்ற வடிவங்களில் மீண்டும் நிலத்துக்குத் திரும்புகிறது.",
        "Water cycle-la thanni aaviya maari clouds form aagum. Appuram mazhai maadhiri boomikku thirumba varum.",
    ]],
    [/\b(?:spaced repetition)\b|இடைவெளி விட்டுப் படித்தல்/u, [
        "Spaced repetition means reviewing material at intervals. Try recalling the answer before checking it, and revisit difficult items sooner.",
        "இடைவெளி விட்டுப் படிப்பது என்பது ஒரே பாடத்தைச் சில நாட்கள் இடைவெளியில் மீண்டும் படிப்பது. பதிலைப் பார்ப்பதற்கு முன் நினைவிலிருந்து சொல்லிப் பாருங்கள்.",
        "Spaced repetition-na ore topic-ai konjam gap vittu revise panradhu. Answer paakuradhukku munnadi nyabagam irundhu solla try pannunga.",
    ]],
    [/\b(?:version control)\b|பதிப்புக் கட்டுப்பாடு/u, [
        "Version control records changes to files over time. It lets teams compare revisions, work on separate changes, and restore an earlier version.",
        "பதிப்புக் கட்டுப்பாடு கோப்புகளில் செய்த மாற்றங்களைப் பதிவு செய்கிறது. மாற்றங்களை ஒப்பிடவும் முந்தைய பதிப்பை மீட்டெடுக்கவும் அது உதவும்.",
        "Version control files-la enna changes pannom nu record pannum. Versions compare pannavum old version restore pannavum help aagum.",
    ]],
    [/\b(?:turnaround time)\b|வேலை முடியும் காலம்/u, [
        "Turnaround time means the time from when work or a request starts to when it is completed or delivered.",
        "ஒரு வேலை தொடங்கியதிலிருந்து அது முடிந்து வழங்கப்படும் வரை ஆகும் நேரமே வேலை முடியும் காலம்.",
        "Turnaround time-na oru velai start aanadhula irundhu complete panni deliver panra varaikkum aagura neram.",
    ]],
    [/\bpython\b|பைத்தான்/u, [
        "Python is a general-purpose programming language used for automation, data analysis, and applications. Its readable syntax makes it a practical first language to learn.",
        "பைத்தான் ஒரு பொதுப் பயன்பாட்டு நிரலாக்க மொழி. வேலைகளைத் தானியக்கமாக்கவும், தரவைப் பகுப்பாய்வு செய்யவும், செயலிகளை உருவாக்கவும் இதைப் பயன்படுத்துகிறார்கள்.",
        "Python oru general-purpose programming language. Tasks automate panna, data analyze panna, apps build panna use panraanga.",
    ]],
    [/\b(?:gravity|gravitational pull)\b|புவியீர்ப்பு/u, [
        "Gravity is the attraction between masses. Near Earth's surface, gravity pulls objects toward the ground.",
        "புவியீர்ப்பு என்பது நிறையுள்ள பொருட்களுக்கு இடையிலான ஈர்ப்பு. பூமியின் அருகில் அது பொருட்களை நிலத்தை நோக்கி இழுக்கிறது.",
        "Gravity-na mass irukkura objects onna onnu attract panradhu. Earth pakkathula indha force objects-ai tharai nokki izhukkum.",
    ]],
    [/\bbackups?\b|காப்புப்பிரதி/u, [
        "A backup is a separate copy you can restore if the original is lost, damaged, or accidentally changed. A backup is only useful if you can actually restore it.",
        "அசல் தரவு தொலைந்தாலோ சேதமடைந்தாலோ தவறாக மாற்றப்பட்டாலோ மீட்டெடுக்க உதவும் தனிப் பிரதியே காப்புப்பிரதி. அதை மீட்டெடுக்க முடிகிறதா என்று சோதிப்பது முக்கியம்.",
        "Backup-na original data lost aanaalo damage aanaalo restore panna use aagura separate copy. Restore panni paathu verify pannradhu mukkiyam.",
    ]],
    [/\blatency\b.*\bthroughput\b|\bthroughput\b.*\blatency\b|தாமதம்.*பரிமாற்ற அளவு/u, [
        "Latency measures how long one operation takes. Throughput measures how much work gets done in a period of time, such as requests per second.",
        "ஒரு செயலை முடிக்க ஆகும் நேரமே தாமதம். வினாடிக்கு எத்தனை கோரிக்கைகள் முடிகின்றன என்பது போன்ற அளவு பரிமாற்றத் திறன்.",
        "Oru request mudikka aagura time latency. Oru second-la ethana requests mudiyudhu maadhiri, oru period-la mudikkura work amount throughput.",
    ]],
    [/\bapi\b|\bapplication programming interface\b|பயன்பாட்டு நிரலாக்க இடைமுகம்/u, [
        "An API defines how one program can request data or actions from another program. It specifies what to send and what to expect back.",
        "ஒரு நிரல் மற்றொரு நிரலிடம் தரவையோ ஒரு செயலையோ எப்படிக் கோர வேண்டும் என்பதை API வரையறுக்கிறது. என்ன அனுப்ப வேண்டும், என்ன பதில் கிடைக்கும் என்பதையும் அது குறிப்பிடுகிறது.",
        "Oru program vera program-kitta data illa action-ai epdi request pannanum nu API sollum. Enna anuppanum, enna response varum nu adhu define pannum.",
    ]],
];
const localized = (values, language) => values[["en", "ta", "tanglish"].indexOf(language)];
const company = /\bwisdo(?:[ -]?tech|[ -]?ai)?\b|விஸ்டோ/u;
const history = /\b(?:found(?:er|ers|ed|ing)|history|started|created|established|origin|create aachu|uruvachanga|aarambichanga|start aachu)\b|^when did .+ (?:start|begin)$|நிறுவிய|தொடங்கிய|வரலாறு/u;
const originPurpose = /\b(?:why|how|purpose|epdi|eppadi|yen)\b|எப்படி|ஏன்/u;
const specificHistory = /\b(?:who|when|which year|date|founders?|yaaru|eppo)\b|யார்|எப்போது|எந்த ஆண்டு|தேதி|\b\d{4}\b/u;
const leadership = /\b(?:owners?|owns|proprietor|ceo|chairperson|managing director|leadership|urimaiyalar|who runs)\b|உரிமையாளர்|நிர்வாக இயக்குநர்/u;
const impliedLeadership = /^(?:(?:enakku|engalukku|please|i (?:need|want)) )?(?:(?:company|unga) )?(?:owner(?:ship)?|founder|ceo|proprietor|urimaiyalar)(?: (?:details|information|name|yaaru|peru|pathi|patti))?(?: (?:venum|sollu(?:nga)?|please|kudu(?:nga)?))?$|^(?:உங்கள் )?(?:நிறுவனத்தின் )?(?:உரிமையாளர்|நிறுவனர்|தலைமை அதிகாரி)(?: பெயர்)?(?: யார்| விவரம் வேண்டும்)?$/u;
const unpublishedCompanyFigures = /\b(?:revenue|valuation|headcount|employee count|salary|profit margin|sales figures)\b|வருவாய்|மதிப்பீட்டுத் தொகை|ஊழியர் எண்ணிக்கை/u;
const goals = /\b(?:mission|vision)\b|தொலைநோக்கு|நோக்கம்/u;
const newest = /\b(?:latest|today|current|live|right now)\b|இன்றைய|தற்போதைய/u;
const companyReference = /^(?:(?:what (?:is|are)|tell me about) )?(?:your|unga|ungalo(?:da|de))\s+(?:company|services|team|portfolio|process|stack|pricing|website pricing|maintenance|contact details|vision|mission)\b|^உங்கள் (?:நிறுவனம்|சேவைகள்|குழு|தொடர்பு|நோக்கம்)/u;
const publishedPricing = /\b(?:pricing|prices?|cost|quote|budget|evlo)\b|விலை|செலவு/u;
const deliveryEstimate = /\b(?:timeline|how long|how many weeks|delivery estimate|evlo naal|eppo mudiyum)\b|எத்தனை (?:நாள்|வாரம்)|கால அளவு/u;
const typicalWebsiteDuration = /^(?:how long (?:does|will|would) (?:a |the |your )?(?:standard |business )?website(?: development)? take|website development timeline)$/u;
const websitePricing = /^(?:website (?:development )?(?:pricing|cost|price)|how much (?:does|would|is) (?:a |your )?(?:standard |business )?website(?: cost)?|what(?:'s|s| is) (?:the )?(?:(?:price|cost) (?:of|for) (?:a |your )?(?:business )?website|website (?:price|cost))|website(?:-ku)? evlo (?:aagum|selavu|cost)|இணையதள(?:த்தின்|த்துக்கு|ம்) (?:விலை|செலவு) என்ன)$/u;
const businessRecord = [
    [/\b(?:contact|phone|email|reach|whatsapp)\b|தொடர்பு|மின்னஞ்சல்/u, "contact"],
    [/\b(?:portfolio|past work|case studies|past projects|confusion clothing|nms dairy farm|inzfyer|saravanan advocate)\b|படைப்புகள்|முந்தைய திட்ட/u, "portfolio"],
    [/\b(?:tech stack|stack|technologies|toolkit)\b|தொழில்நுட்பக் கருவி/u, "company_stack"],
    [/\b(?:process|steps|workflow)\b|செயல்முறை|படிகள்/u, "company_process"],
    [/\b(?:industries|business types|who do you work with)\b|தொழில் வகை/u, "company_industries"],
    [/\b(?:maintenance|after launch support|ongoing support)\b|பராமரிப்பு/u, "company_maintenance"],
    [/\b(?:services|offerings|what do you (?:build|offer))\b|என்ன சேவை|சேவைகள்/u, "company_services"],
    [/\b(?:about|overview|introduce|pathi|patti|enna|sollu|sollunga|what is|who is|what does|based|headquarters|hq|location|team)\b|பற்றி|என்ன|எங்கு/u, "company_info"],
];
const explanation = /^(?:what (?:is|are)|define|explain|describe|meaning of|tell me about|teach me about)\b|\b(?:enna|ennadhu|pathi sollu(?:nga)?)\b|என்ன|விளக்க/u;
const repeat = /^(?:explain (?:that|it) again|repeat that|say that again|adhe marubadiyum sollunga|மீண்டும் விளக்குங்கள்)$/u;
const joke = /^(?:tell me (?:a joke|something funny)|got a joke|oru joke sollu(?:nga)?|ஒரு நகைச்சுவை சொல்லுங்கள்)$/u;
const expression = /^(?:(?:calculate|what is|solve|கணக்கிடு(?:ங்கள்)?|கணக்குப் போடு)\s+)?(-?\d{1,8}(?:\.\d{1,6})?)\s*(\+|-|\*|×|÷|\/|plus|minus|times|multiplied by|divided by)\s*(-?\d{1,8}(?:\.\d{1,6})?)(?:\s*(?:=|enna|என்ன))?$/u;
const operators = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b };
const operatorAliases = { plus: "+", minus: "-", times: "*", "multiplied by": "*", "divided by": "/", "×": "*", "÷": "/" };
const contactRequest = /^(?:(?:what(?:'s|s| is) )?(?:your |unga )?(?:contact(?: number| details)?|phone number|whatsapp number|email address)(?: (?:please|kudu(?:nga)?|sollu(?:nga)?))?|how (?:do|can) i (?:get in touch|contact you)|உங்கள் தொடர்பு எண்|தொடர்பு விவரங்கள்)$/u;
const servicesRequest = /^(?:what (?:services do you (?:offer|provide)|do you (?:offer|build))|(?:neenga|unga team) enna services? (?:panreenga|panringa|pannuveenga)|என்னென்ன சேவைகள் (?:வழங்குகிறீர்கள்|செய்கிறீர்கள்))$/u;
const businessAiRequest = /^(?:(?:do|can) you (?:use|offer|integrate) (?:ai|artificial intelligence)(?: (?:tools|for business(?:es)?))?|நீங்கள் (?:ai|செயற்கை நுண்ணறிவை) (?:பயன்படுத்துகிறீர்களா|இணைக்க முடியுமா))$/u;
const asksFirmDate = /\b(?:guarantee|promise|commit to) (?:exactly when|an? (?:exact |fixed |firm )?(?:launch|delivery) (?:date|day))\b|(?:வெளியீட்டு|வழங்கும்) தேதியை உறுதியாக/u;
const businessAdviceRequest = /^(?:(?:how (?:can|do) i|what can i do to) (?:improve|grow) (?:my|our) (?:small )?business|(?:en|enga) business(?:-a|-ai|-ku)? (?:epdi|eppadi) (?:improve|grow) pannalaam|என் (?:வணிகத்தை|தொழிலை) எப்படி மேம்படுத்தலாம்)$/u;
const statementBoundary = /\.\s+(?=(?:how|what|why|where|when|can|could|would)\b)/u;
const businessAdvice = [
    "Start with one measurable goal, such as more qualified enquiries or fewer hours spent on admin. What kind of business do you run, and where are you losing the most time or customers?",
    "முதலில் ஒரு தெளிவான இலக்கைத் தேர்ந்தெடுங்கள். உதாரணமாக, வாடிக்கையாளர் விசாரணைகளை அதிகரிப்பது அல்லது நிர்வாக வேலை நேரத்தைக் குறைப்பது. நீங்கள் என்ன தொழில் செய்கிறீர்கள்? எந்த இடத்தில் அதிக நேரம் செலவாகிறது?",
    "Mudhalla oru measurable goal choose pannunga. Customer enquiries adhigama varanuma, illa admin work time kuraiyanuma? Neenga enna business panreenga, endha step-la adhiga time pogudhu?",
];
const unavailable = [
    "I don’t have verified information on that. Could you narrow the question or share a source you’d like to discuss?",
    "அதைப் பற்றிய சரிபார்க்கப்பட்ட தகவல் என்னிடம் இல்லை. கேள்வியை இன்னும் குறிப்பாகக் கேட்கலாமா? தகவல் ஆதாரம் இருந்தால் அதைப் பகிரலாம்.",
    "Adha pathi verified information en kitta illa. Endha detail venum nu sollunga, illa discuss panna oru source share pannunga.",
];

export function createKnowledgeResponder(responses, experimentalLookup) {
    let previous;
    const remembered = () => previous && (!previous.expires || new Date().toISOString().slice(0, 10) < previous.expires)
        ? previous : null;
    const companyAnswer = (key, language) => responses[key]
        ? { route: "company_knowledge", text: responses[key][language], translations: responses[key], source: key }
        : null;
    function lookup(text, language, modelHint) {
        text = text.replace(/^(?:next|now|also),\s+/u, "");
        if (asksFirmDate.test(text)) {
            const estimate = companyAnswer("project_timeline", language);
            const limitation = localized([
                "I can’t confirm a firm launch date here.",
                "இங்கே ஒரு உறுதியான வெளியீட்டுத் தேதியைத் தெரிவிக்க முடியாது.",
                "Inga exact launch date-ai confirm panna mudiyadhu.",
            ], language);
            return { route: "knowledge_unavailable", text: estimate ? limitation + " " + estimate.text : limitation,
                source: estimate?.source };
        }
        if (impliedLeadership.test(text) || (company.test(text) && leadership.test(text))) {
            const key = /\bfounders?\b|நிறுவனர்/u.test(text)
                ? "company_founding_unavailable" : "company_ownership_unavailable";
            const record = companyAnswer(key, language);
            return record ? {...record, route: "knowledge_unavailable"} : null;
        }
        if (repeat.test(text)) {
            const prior = remembered();
            if (prior) return prior.language === language ? prior
                : prior.translations ? {...prior, text: prior.translations[language]} : null;
        }
        if (contactRequest.test(text) && !companyReference.test(text)) {
            const answer = companyAnswer("contact", language);
            // Preserve the existing public route tag for shared contact enquiries.
            return answer ? {...answer, route: "business"} : null;
        }
        if (servicesRequest.test(text)) return companyAnswer("company_services", language);
        if (businessAiRequest.test(text)) return companyAnswer("ai_solutions", language);
        // A leading setup sentence can give context without changing the actual question.
        const question = text.split(statementBoundary).at(-1);
        if (businessAdviceRequest.test(question)) return { route: "business_advice", text: localized(businessAdvice, language) };
        if (joke.test(text)) return { route: "social", text: localized([
            "Why did the computer take a break? It had too many tabs open.",
            "கணினி ஏன் ஓய்வு கேட்டது? திறந்திருந்த டேப்களை எல்லாம் மூட நேரம் வேண்டுமாம்!",
            "Computer yen break eduthuchu? Romba tabs open-aa irundhuchaam!",
        ], language) };
        const math = expression.exec(text);
        if (math) {
            const [, left, symbol, right] = math;
            const operator = operatorAliases[symbol] ?? symbol;
            const value = operators[operator](Number(left), Number(right));
            if (!Number.isFinite(value)) return { route: "math", text: localized([
                "Division by zero is undefined.", "பூஜ்ஜியத்தால் வகுக்க முடியாது.", "Zero-vaala divide panna mudiyadhu.",
            ], language) };
            return { route: "math", text: `${left} ${symbol} ${right} = ${Number(value.toPrecision(12))}` };
        }
        if (typicalWebsiteDuration.test(text)) return companyAnswer("company_delivery_estimates", language);
        if (websitePricing.test(text)) return companyAnswer("company_base_pricing", language);
        if (company.test(text) || companyReference.test(text)) {
            if (unpublishedCompanyFigures.test(text)) {
                const figures = companyAnswer("company_figures_unavailable", language);
                if (figures) return {...figures, route: "knowledge_unavailable"};
            }
            if (history.test(text) && (!originPurpose.test(text) || specificHistory.test(text))) {
                const founding = companyAnswer("company_founding_unavailable", language);
                return founding ? {...founding, route: "knowledge_unavailable"} : null;
            }
            if (unpublishedCompanyFigures.test(text) || newest.test(text))
                return { route: "knowledge_unavailable", text: localized(unavailable, language) };
            if (history.test(text)) return companyAnswer("company_origin", language);
            if (goals.test(text)) return companyAnswer("company_goal", language);
            if (deliveryEstimate.test(text)) return companyAnswer("company_delivery_estimates", language);
            if (publishedPricing.test(text)) return companyAnswer("company_base_pricing", language);
            const key = businessRecord.find(([pattern]) => pattern.test(text))?.[1];
            if (key) return companyAnswer(key, language);
            if (/^(?:wisdo(?:[ -]?tech)?|விஸ்டோ)$/u.test(text)) return companyAnswer("company_info", language);
        }
        const documented = experimentalLookup?.(text, language, modelHint?.intent);
        if (documented) return documented;
        if (newest.test(text)) return null;
        const explicitExplanation = explanation.test(text);
        // The development classifier can open retrieval only for compact topic labels.
        const indexed = modelHint?.record;
        if (indexed && !indexed.startsWith("local_fact_cards/")) {
            const record = companyAnswer(indexed, language);
            if (record) return { ...record, modelAssisted: true };
        }
        const indexedCard = indexed?.startsWith("local_fact_cards/") ? cards[Number(indexed.split("/")[1])] : null;
        const assisted = !explicitExplanation && (indexedCard ||
            modelHint?.intent === "knowledge" && /^[\p{L}\p{M}\s-]{2,50}$/u.test(text));
        if (!explicitExplanation && !assisted) return null;
        const matches = cards.filter(([topic]) => topic.test(text));
        const card = matches.length === 1 ? matches[0] : matches.length === 0 ? indexedCard : null;
        if (!card) return null;
        const translations = Object.fromEntries(["en", "ta", "tanglish"].map(code => [code, localized(card[1], code)]));
        return { route: "general_knowledge", text: translations[language], translations,
            source: "local_fact_cards/" + cards.indexOf(card), modelAssisted: !!assisted || matches.length === 0 };
    }
    return {
        reset() { previous = null; },
        restate(language) { return remembered()?.translations?.[language]; },
        focus() { return previous?.route; },
        rememberResponse(key, route, language) {
            const translations = responses[key];
            previous = { route, language, translations, text: translations[language] };
            return previous.text;
        },
        answer(text, language, modelHint) {
            const clauses = (experimentalLookup
                ? text.split(/\s*(?:[?;]+|[, ]+\band\s+(?=(?:who|what|when|where|why|how|can|could|explain|define)\b))\s*/u)
                : text.split(/\s*[?;]+\s*/u)).filter(Boolean);
            if (clauses.length > 4) return null;
            const answers = clauses.map(clause => lookup(clause, language, clauses.length === 1 ? modelHint : null));
            if (!answers.some(Boolean)) { previous = null; return null; }
            const available = answers.filter(Boolean);
            const route = available[0].route;
            const result = { route, language, text: answers.map(answer => answer?.text ?? localized(unavailable, language)).join("\n\n"),
                sources: available.flatMap(answer => answer.source ? [answer.source] : []),
                modelAssisted: available.some(answer => answer.modelAssisted),
                ...(experimentalLookup ? { answerParts: answers.map(answer => ({
                    route: answer?.route ?? "knowledge_unavailable", source: answer?.source ?? null,
                    component: answer?.modelAssisted ? "student_and_retrieval" : answer?.source ? "reviewed_retrieval"
                        : answer?.route === "math" ? "calculator" : "grounded_dialogue",
                })) } : {}) };
            previous = available.length === 1 && answers.length === 1
                ? { ...result, translations: available[0].translations, expires: available[0].expires } : null;
            return result;
        },
    };
}
