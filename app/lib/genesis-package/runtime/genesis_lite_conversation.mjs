/** Local structured conversation. Supply a qualified classifier only for free-text mode. */
const SERVICES = ["web_development", "ecommerce", "software_development", "ai_solutions",
    "chatbot_development", "business_automation"];
const PRODUCTS = ["clothing", "food", "other"];
const LANGUAGES = ["en", "ta", "tanglish"];
export const CHAT_BRAND = "WISDO AI GENESIS";
export const ASSISTANT_NAME = "WISDO AI";
const social = {
    en: {
        welcome: `Welcome! I’m ${CHAT_BRAND}. Tell me what you’re planning, and I’ll help you find the right WISDO TECH service.`,
        greeting: "Hello! What can I help you with today?",
        introduction: "Nice to meet you. What can I help you with today?",
        thanks: "You’re welcome. Is there anything else you’d like to discuss?",
        feedback: "Thanks for the feedback. What would you like me to clarify?",
        closing: "Thanks for chatting with me. Feel free to come back if you have more questions. Have a lovely day!",
        clarify: "Which service or part of your project would you like to discuss?",
        switched: "Of course, we can continue in English.",
        followup: "Let’s pin down what you need.",
    },
    ta: {
        welcome: `வணக்கம்! உங்களை வரவேற்கிறேன். நான் ${CHAT_BRAND}. உங்கள் தேவையைச் சொல்லுங்கள். அதற்கு ஏற்ற WISDO TECH சேவையைத் தேர்ந்தெடுக்க உதவுகிறேன்.`,
        greeting: "வணக்கம்! இன்று உங்களுக்கு என்ன உதவி வேண்டும்?",
        introduction: "உங்களைச் சந்தித்ததில் மகிழ்ச்சி. இன்று உங்களுக்கு எப்படி உதவலாம்?",
        thanks: "மகிழ்ச்சி! வேறு ஏதாவது பற்றிப் பேச விரும்புகிறீர்களா?",
        feedback: "உங்கள் கருத்துக்கு நன்றி. எதை இன்னும் தெளிவாக விளக்க வேண்டும்?",
        closing: "எங்களுடன் பேசியதற்கு நன்றி. வேறு கேள்விகள் இருந்தால் மீண்டும் கேளுங்கள். இனிய நாள்!",
        clarify: "எந்தச் சேவை அல்லது திட்டத்தின் எந்தப் பகுதியைப் பற்றிப் பேச விரும்புகிறீர்கள்?",
        switched: "சரி, தமிழிலேயே தொடரலாம்.",
        followup: "சரி, உங்கள் தேவையை இன்னும் கொஞ்சம் தெரிந்துகொள்வோம்.",
    },
    tanglish: {
        welcome: `Vanakkam! Naan ${CHAT_BRAND}. Enna project plan panreenga nu sollunga. Unga thevaikku etha WISDO TECH service-ai choose panna help panren.`,
        greeting: "Vanakkam! Innaikku ungalukku enna help venum?",
        introduction: "Ungala sandhichadhula sandhosham. Enna help venum nu sollunga.",
        thanks: "Sandhosham! Vera edhaavadhu pathi pesalaama?",
        feedback: "Endha pagudhi puriyalainu sollunga. Adha innum theliva vilakkuren.",
        closing: "Enga kitta pesinadhukku nandri. Vera kelvi irundhaa thirumba kelunga. Iniya naal!",
        clarify: "Endha service illa project-oda endha pagudhi pathi pesanum?",
        switched: "Seri, Tanglish-la pesalaam.",
        followup: "Seri, unga project-ku enna venum nu paakalaam.",
    },
};

const copy = {
    en: {
        services: ["Website", "Online store", "Custom software", "AI solution", "Chatbot", "Automation"],
        products: ["Clothing", "Food", "Other products"],
        labels: {pricing:"Pricing", project_timeline:"Timeline", lead:"Share contact details",
            consent:"I agree", decline:"No thanks", payments:"Online payments", inventory:"Inventory",
            tracking:"Order tracking", reset:"Start over"},
        choose: "What would you like help with?",
        website: "Do you need an informational website, or a store where customers can place orders?",
        chooseWebsite: "Please choose Website for an informational site, or Online store if you want to take orders.",
        productsPrompt: "An online store sounds like the right fit. What are you planning to sell?",
        options: "Which features would you like to discuss: online payments, inventory management, or order tracking?",
        next: "What else would you like to discuss about this project?",
        consent: "Would you like to enter an email or phone number for this enquiry? It stays in this session and is never sent.",
        contact: "Enter an email or phone number. You can cancel or start over at any time.",
        invalid: "Enter a valid email or phone number, or cancel.",
        saved: "Your contact details are held in this session only. Nothing was sent to WISDO TECH. To reach the team, use the official contact details below.",
        cancelled: "Contact collection cancelled.",
        privacy: "Please use the contact details option before entering an email address or phone number.",
        variations: ["Thanks. I've noted that for this conversation.", "Understood. I've added that to this conversation."],
    },
    ta: {
        services: ["இணையதளம்", "இணையக் கடை", "தனிப்பயன் மென்பொருள்", "AI தீர்வு", "சாட்பாட்", "தானியக்கம்"],
        products: ["ஆடைகள்", "உணவுப் பொருட்கள்", "பிற பொருட்கள்"],
        labels: {pricing:"விலை மதிப்பீடு", project_timeline:"கால அளவு", lead:"தொடர்பு விவரங்களைப் பகிர",
            consent:"ஒப்புக்கொள்கிறேன்", decline:"வேண்டாம்", payments:"இணையக் கட்டணம்", inventory:"சரக்கு மேலாண்மை",
            tracking:"ஆர்டர் கண்காணிப்பு", reset:"மீண்டும் தொடங்கு"},
        choose: "எந்தச் சேவைக்கு உதவி வேண்டும்?",
        website: "தகவல் இணையதளம் வேண்டுமா, அல்லது வாடிக்கையாளர்கள் ஆர்டர் செய்யும் இணையக் கடை வேண்டுமா?",
        chooseWebsite: "தகவல் வழங்க இணையதளத்தைத் தேர்ந்தெடுங்கள். ஆர்டர்களைப் பெற இணையக் கடையைத் தேர்ந்தெடுங்கள்.",
        productsPrompt: "உங்களுக்கு இணையக் கடை வேண்டும் என்று புரிந்தது. என்ன பொருட்களை விற்கப் போகிறீர்கள்?",
        options: "இணையத்தில் பணம் செலுத்துவது, சரக்கைக் கணக்கில் வைப்பது, ஆர்டர்களைக் கண்காணிப்பது — இதில் எது உங்களுக்கு முக்கியம்?",
        next: "இந்தத் திட்டத்தைப் பற்றி வேறு என்ன தெரிந்துகொள்ள விரும்புகிறீர்கள்?",
        consent: "இந்த விசாரணைக்கு மின்னஞ்சல் அல்லது தொலைபேசி எண்ணை உள்ளிட விரும்புகிறீர்களா? அது இந்த அமர்வில் மட்டுமே இருக்கும், அனுப்பப்படாது.",
        contact: "மின்னஞ்சல் அல்லது தொலைபேசி எண்ணை உள்ளிடுங்கள். எப்போது வேண்டுமானாலும் ரத்து செய்யலாம் அல்லது மீண்டும் தொடங்கலாம்.",
        invalid: "சரியான மின்னஞ்சல் அல்லது தொலைபேசி எண்ணை உள்ளிடுங்கள் அல்லது ரத்து செய்யுங்கள்.",
        saved: "உங்கள் தொடர்பு விவரம் இந்த அமர்வில் மட்டுமே உள்ளது. விஸ்டோ டெக்கிற்கு எதுவும் அனுப்பப்படவில்லை. நிறுவனத்தை அணுக கீழுள்ள அதிகாரப்பூர்வ விவரங்களைப் பயன்படுத்துங்கள்.",
        cancelled: "தொடர்பு விவரச் சேகரிப்பு ரத்து செய்யப்பட்டது.",
        privacy: "மின்னஞ்சல் அல்லது தொலைபேசி எண்ணை உள்ளிடுவதற்கு முன் தொடர்பு விவர விருப்பத்தைத் தேர்ந்தெடுங்கள்.",
        variations: ["நன்றி. இந்த உரையாடலுக்காகக் குறித்துவைத்தேன்.", "புரிந்தது. இதை இந்த உரையாடலில் சேர்த்துள்ளேன்."],
    },
    tanglish: {
        services: ["Website", "Online kadai", "Custom software", "AI solution", "Chatbot", "Automation"],
        products: ["Clothing", "Food products", "Vera products"],
        labels: {pricing:"Evlo cost?", project_timeline:"Evlo naal?", lead:"Contact details share panna",
            consent:"Sammatham", decline:"Vendam", payments:"Online payment", inventory:"Stock management",
            tracking:"Order tracking", reset:"Thirumba start pannunga"},
        choose: "Endha service-ku help venum?",
        website: "Unga kadai pathi customers therinjukka oru website venuma, illa online-la order panna oru store venuma?",
        chooseWebsite: "Kadai pathi details kaatta Website-ai choose pannunga. Online-la orders edukka Online kadai-ai choose pannunga.",
        productsPrompt: "Seri, ungalukku online store venum. Enna products sell panna poreenga?",
        options: "Online payment, stock management, order tracking — idhula ungalukku edhu mukkiyam?",
        next: "Indha project pathi vera enna therinjukkanum?",
        consent: "Indha enquiry-ku email illa phone number kudukka viruppama? Idhu indha session-la mattum irukkum. Yaarukkum anuppa maattom.",
        contact: "Email illa phone number enter pannunga. Eppo venumnaalum cancel pannalaam illa thirumba start pannalaam.",
        invalid: "Valid email illa phone number enter pannunga, illa cancel pannunga.",
        saved: "Contact details indha session-la mattum irukku. WISDO TECH-ku edhuvum anuppala. Team-ah reach panna keezha irukkura official details use pannunga.",
        cancelled: "Contact details collection cancel aayiduchu.",
        privacy: "Email illa phone number kudukkarathukku munnadi contact details option select pannunga.",
        variations: ["Seri, indha conversation-ku note panniten.", "Purinjiduchu, indha conversation-la add panniten."],
    },
};

const phrases = {
    pricing: ["how much", "how much does it cost", "what will it cost", "price", "pricing", "evlo cost aagum",
        "evlo cost", "evlo selavu", "எவ்வளவு செலவாகும்", "விலை என்ன"],
    project_timeline: ["timeline", "how long", "how long will it take", "evlo naal", "எவ்வளவு நேரம் ஆகும்", "எத்தனை நாட்கள் ஆகும்"],
    ecommerce: ["online store", "online shop", "online kadai", "இணையக் கடை", "ஆன்லைன் கடை"],
    clothing: ["clothing", "clothes", "ஆடை", "ஆடைகள்", "dress items"],
    food: ["food", "food products", "உணவு", "உணவுப் பொருட்கள்"],
};
const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[‘’]/gu, "'").trim()
    .replace(/[?.!,…]+$/u, "").trim().replace(/\s+/gu, " ");
const email = /^[^\s@<>]+@[^\s@<>]+\.[\p{L}]{2,}$/u;
const phone = /^\+?[0-9 ()-]{7,24}$/u;
const websiteForShop = /^(?:(?:i|we) (?:need|want) |(?:can|could) you (?:build|make|create) )?(?:a |an )?(?:website|site) for (?:my |our |the |a )?(?:shop|store)$|^(?:(?:enga|en|namma) )?(?:shop|kadai) ku (?:oru )?website (?:venum|pannanum)$|^(?:(?:என்|எங்கள்|எனது|எமது|ஒரு) )?கடைக்கு (?:ஓர் |ஒரு )?(?:இணையதளம்|வலைத்தளம்) (?:வேண்டும்|தேவை)$/u;
const productPrefix = /^(?:(?:we|i) (?:sell|stock) |(?:we|i) (?:want|plan) to sell |(?:naanga|naangal|naan) |(?:நாங்கள்|நான்) )/u;
const productSuffix = /(?: virkirom| vikkarom| விற்கிறோம்| விற்க வேண்டும்)$/u;
const shortClarification = /^(?:yes|no|okay|ok|sure|maybe|seri|aama|illai|ஆம்|இல்லை|சரி)$/u;
const ecommercePricing = {
    en: "For your store, should we start with the product catalogue or online payments?",
    ta: "உங்கள் கடைக்குப் பொருள் பட்டியல் அல்லது இணையக் கட்டணம் — எதைப் பற்றி முதலில் பேசலாம்?",
    tanglish: "Unga store-ku product catalogue pathi mudhalla pesalaama, illa online payment pathi pesalaama?",
};
const guidance = {
    en: {
        web_development: "What should visitors be able to do on your website?",
        software_development: "Which task would you like the software to handle first?",
        ai_solutions: "What would you like AI to help your team with?",
        chatbot_development: "What kinds of questions do your customers usually ask?",
        business_automation: "Which steps are taking up the most time for your team?",
        clothing: "Got it, you’re selling clothing.", food: "Got it, you’re selling food products.",
        other: "Thanks, let’s talk through what your store needs.",
    },
    ta: {
        web_development: "உங்கள் இணையதளத்தைப் பார்ப்பவர்கள் அதில் என்ன செய்ய வேண்டும்?",
        software_development: "இந்த மென்பொருள் முதலில் எந்த வேலையைச் செய்ய வேண்டும்?",
        ai_solutions: "உங்கள் குழுவுக்கு எந்த வேலையில் செயற்கை நுண்ணறிவு உதவ வேண்டும்?",
        chatbot_development: "உங்கள் வாடிக்கையாளர்கள் பொதுவாக என்ன கேட்பார்கள்?",
        business_automation: "உங்கள் குழுவின் நேரத்தை அதிகம் எடுத்துக்கொள்ளும் வேலை எது?",
        clothing: "சரி, நீங்கள் ஆடைகளை விற்கப் போகிறீர்கள்.", food: "சரி, நீங்கள் உணவுப் பொருட்களை விற்கப் போகிறீர்கள்.",
        other: "நன்றி. உங்கள் கடைக்கு என்ன தேவை என்பதைப் பற்றிப் பேசலாம்.",
    },
    tanglish: {
        web_development: "Website-ku varra customers anga enna seiya mudiyanum?",
        software_development: "Software mudhalla endha velaiyai seiyanum?",
        ai_solutions: "Unga team-ku endha velaila AI help venum?",
        chatbot_development: "Unga customers vazhakkama enna kelvigal kepaanga?",
        business_automation: "Endha velai unga team-ku adhiga neram edukkudhu?",
        clothing: "Seri, neenga clothes sell panna poreenga.", food: "Seri, neenga food products sell panna poreenga.",
        other: "Nandri. Unga store-ku enna venum nu pesalaam.",
    },
};
const nextRequirement = {
    en: {
        web_development: "Who will use the website, and what should they be able to do there?",
        software_development: "Tell me how you handle that task today and what you’d like the software to change.",
        ai_solutions: "Can you share one example of a task you’d like AI to help with?",
        chatbot_development: "Share a question customers often ask and how your team answers it now.",
        business_automation: "Tell me which steps you repeat and how often you do them.",
    },
    ta: {
        web_development: "இணையதளத்தை யார் பயன்படுத்துவார்கள்? அவர்கள் அதில் என்ன செய்ய வேண்டும்?",
        software_development: "அந்த வேலையை இப்போது எப்படிச் செய்கிறீர்கள்? மென்பொருள் வந்தால் என்ன மாற வேண்டும்?",
        ai_solutions: "செயற்கை நுண்ணறிவு உதவ வேண்டிய ஒரு வேலையை உதாரணமாகச் சொல்லுங்கள்.",
        chatbot_development: "வாடிக்கையாளர்கள் அடிக்கடி கேட்கும் ஒரு கேள்வியையும் இப்போது நீங்கள் சொல்லும் பதிலையும் பகிருங்கள்.",
        business_automation: "எந்த வேலைகளைத் திரும்பத் திரும்பச் செய்கிறீர்கள்? எத்தனை முறை செய்ய வேண்டியிருக்கிறது?",
    },
    tanglish: {
        web_development: "Website-ai yaar use pannuvaanga? Avanga anga enna seiyanum?",
        software_development: "Andha velaiyai ippo eppadi seireenga? Software vandhaa enna maaranum?",
        ai_solutions: "AI help venum-nu ninaikkura oru velaiyai example-ah sollunga.",
        chatbot_development: "Customers adikkadi kekkura oru kelviyaiyum unga team ippo tharura badhilaiyum sollunga.",
        business_automation: "Endha velaiyai thirumba thirumba seireenga? Evlo adikkadi seiyanum?",
    },
};
const hello = /^(?:hi+i*|hello+|hey+|heyy+|helo|good (?:morning|afternoon|evening|day)|vanakkam+|vanakam+|வணக்கம்|(?:இனிய )?(?:காலை|மாலை|மதிய) வணக்கம்)(?: (?:there|team|wisdo|wisdo ai|nanba|நண்பரே|அனைவருக்கும்))?$/u;
const leadingHello = /^(?:hi+i*|hello+|hey+|helo|vanakkam+|vanakam+|வணக்கம்|good morning)[,!.]+\s+/u;
const appreciation = /^(?:thank(?: you|s|s a lot| you so much)(?: for (?:the |your )?help)?|many thanks|much appreciated|really helpful|very helpful|that helped|good job|nandri(?: romba)?|romba nandri|nandrii|super nandri|helpful ah irundhuchu|நன்றி(?: மிகவும்)?|மிக்க நன்றி|உங்கள் உதவிக்கு நன்றி|பயனுள்ளதாக இருந்தது)$/u;
const closing = /^(?:bye+|good[ -]?bye|see you(?: later| soon| tomorrow)?|talk to you later|have (?:a good|a nice|a great) day|thanks[, ]+bye|take care|i(?:'m| am) done|that(?:'s| is) all(?: for now)?|poi(?:tu|ttu) varen|apparam pesalaam|piragu pesalaam|nandri[, ]+bye|வேறு எதுவும் வேண்டாம்|பிறகு பேசலாம்|மீண்டும் சந்திப்போம்|போய்வருகிறேன்|இத்துடன் முடித்துக் கொள்கிறேன்|விடைபெறுகிறேன்)$/u;
const feedback = /^(?:that (?:wasn't|was not) clear|i(?:'m| am) confused|please explain again|puriyala|marubadiyum sollunga|தெளிவாக இல்லை|புரியவில்லை|மீண்டும் விளக்குங்கள்)$/u;
const selfIntro = /^(?:my name is|i am|i'm|naan|en peyar|என் பெயர்|எனது பெயர்)\s+[\p{L}\p{M}][\p{L}\p{M}'’-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}'’-]*)?$/iu;
const assistantIntro = /^(?:who are you|what is your name|introduce yourself|neenga yaaru|unga peru enna|நீங்கள் யார்|உங்கள் பெயர் என்ன)$/u;
const discourse = /^(?:actually|instead|on second thought|rather|அதற்குப் பதிலாக|அதற்கு பதிலாக|உண்மையில்|adhukku badhila|athukku bathila)(?:\s*[,–—:]\s*|\s+)/u;
const tamilDative = /^(எனக்கு|எங்களுக்கு|எங்கள் நிறுவனத்திற்கு|என் நிறுவனத்திற்கு|எங்கள் குழுவுக்கு|எங்கள் வணிகத்திற்கு)(?:க்|ச்|த்|ப்)?(?=\s|[\p{Script=Tamil}])/u;
const joinedTamilNeed = /^(.*?[\p{Script=Tamil}])\s*(வேண்டும்|தேவை)$/u;
const requestPrefix = /^(?:(?:we|i) (?:need|want|would like) (?:a |an |some )?|i'd like (?:a |an |some )?|(?:can|could|would) you (?:build|develop|create|make) (?:a |an )?|(?:we are |i am )?looking for (?:a |an )?|please (?:build|develop|create|make) (?:a |an )?|(?:enga company ku|enga business ku|enakku|namakku|enga team ku|engalukku) )/u;
const serviceNeed = /(?:\s+(?:venum|vaenum|venunga|pannanum|panni thanga)|\s+(?:வேண்டும்|தேவை|உருவாக்க வேண்டும்))$/u;
const serviceTerms = [
    ["web_development", /^(?:business |company |informational |corporate |responsive |new )?(?:website|web site|webiste|web page|இணையதளம்|இணையத் தளம்|வலைத்தளம்)$/u],
    ["ecommerce", /^(?:e[ -]?commerce(?: website| site)?|online (?:store|shop|kadai)|இணையக் கடை|ஆன்லைன் கடை|மின்னணு வணிகத் தளம்)$/u],
    ["software_development", /^(?:custom |business |internal )?(?:software|sotfware|softwere|app|application|dashboard tool|மென்பொருள்|தனிப்பயன் மென்பொருள்|செயலி)$/u],
    ["ai_solutions", /^(?:an? )?(?:ai (?:solution|integration|tool)|machine learning solution|செயற்கை நுண்ணறிவுத் தீர்வு|செயற்கை நுண்ணறிவு தீர்வு|ai தீர்வு)$/u],
    ["chatbot_development", /^(?:(?:customer support |whatsapp )?(?:chatbot|chat bot|chatbt)|உரையாடல் உதவியாளர்|சாட்பாட்|வாடிக்கையாளர் சாட்பாட்)$/u],
    ["business_automation", /^(?:business automation|workflow automation|automation|பணிமுறை தானியக்கம்|தானியக்கம்)$/u],
];
const priceAsk = /^(?:what(?:'s| is) (?:the )?(?:price|cost|quote)(?: for (?:it|this|that))?|how much (?:would|will) (?:it|this|that) cost|(?:rough )?(?:price|cost) estimate|cost(?: please)?|cot[s]? estimate|quotation please|ev+lo (?:cost|selavu)(?: aagu[mn])?|evalo (?:cost|selavu)|செலவு என்ன|கட்டணம் என்ன|விலை மதிப்பீடு வேண்டும்)$/u;
const timeAsk = /^(?:what(?:'s| is) the (?:timeline|turnaround)|(?:estimated )?(?:timeline|turnaround)(?: please)?|how long (?:would|will) (?:it|this|that) take|eppo mudiyum|evlo (?:naal|neram)(?: aagum)?|எப்போது முடியும்|கால அளவு என்ன|எத்தனை நாள் ஆகும்)$/u;
const englishSignals = /\b(?:we (?:need|want)|i (?:need|want|would)|i'd like|(?:can|could|would) you|please|how much|how long|what(?:'s| is)|thank you|good (?:morning|evening|afternoon)|see you|take care|have a (?:good|nice|great) day)\b/u;
const romanSignals = /\b(?:vanakkam+|vanakam+|nandri+|venum|vaenum|venunga|ev+lo|evalo|aagu[mn]|pannanum|puriyala|pesalaam|varen|thevai|ippadi|eppo|panni thanga|romba)\b/u;
const incompleteReference = /^(?:what about (?:this|that|it)|can you help with (?:this|that)|could you clarify|what next|and then|adhu enna|appuram enna|idhu epdi|இதற்கு என்ன|அடுத்து என்ன|இது எப்படி)$/u;
const incompleteRequest = /^(?:(?:i|we) (?:need|want)(?: (?:it|this|that|something))?|(?:enakku|engalukku|namakku) (?:venum|thevai)|(?:எனக்கு|எங்களுக்கு)(?:த்|ப்|க்|ச்)?\s*(?:தேவை|வேண்டும்))$/u;
const contactAsk = /^(?:contact details|how (?:can|do) i contact (?:you|wisdo(?: tech)?)|(?:your )?phone number|email address|unga contact details|eppadi contact panradhu|தொடர்பு விவரங்கள்|உங்களை எப்படித் தொடர்புகொள்வது)$/u;
const languageChoice = [
    ["en", /^(?:english(?: please)?|(?:speak|reply|continue) in english(?: please)?|english la sollunga|ஆங்கிலத்தில் சொல்லுங்கள்)$/u],
    ["ta", /^(?:tamil(?: please)?|(?:speak|reply|continue) in tamil(?: please)?|tamil la sollunga|தமிழில்(?: சொல்லுங்கள்| பேசுங்கள்)?|தமிழ் வேண்டும்)$/u],
    ["tanglish", /^(?:tanglish(?: please)?|(?:speak|reply|continue) in tanglish(?: please)?|tanglish la sollunga|டாங்க்லிஷில் சொல்லுங்கள்)$/u],
];

function serviceIntent(text) {
    let subject = text.replace(discourse, "").replace(tamilDative, "").trim()
        .replace(requestPrefix, "").replace(serviceNeed, "").trim();
    // Segment only supported request morphology. The original input remains intact.
    if (joinedTamilNeed.test(subject)) subject = subject.replace(joinedTamilNeed, "$1").trim();
    return serviceTerms.find(([, pattern]) => pattern.test(subject))?.[0];
}

function commercialIntent(text) {
    if (phrases.pricing.includes(text) || priceAsk.test(text)) return "pricing";
    if (phrases.project_timeline.includes(text) || timeAsk.test(text)) return "project_timeline";
}

export function createLiteConversation({ assets, classify, language = "en" }) {
    if (!LANGUAGES.includes(language)) throw new TypeError("Unsupported language");
    for (const intent of [...SERVICES, "pricing", "project_timeline", "contact", "unknown"]) {
        if (!LANGUAGES.every(code => typeof assets?.responses?.[intent]?.[code] === "string")) {
            throw new TypeError("Missing verified business responses");
        }
    }
    const markers = new Set([...assets.language_markers, "selavu", "kadai", "naal"]);
    let lang, languagePreference, service, stage, product, features, variation, lead, introduced;
    function reset() {
        lang = language; languagePreference = null; service = null; stage = "choice"; product = null;
        features = new Set(); variation = 0; lead = null; introduced = false;
    }
    reset();
    function options(ids = []) {
        return ids.map(id => ({ id, label: copy[lang].services[SERVICES.indexOf(id)]
            ?? copy[lang].products[PRODUCTS.indexOf(id)] ?? copy[lang].labels[id] }));
    }
    function result(text, route, ids = []) {
        return { text, route, language: lang, options: options(ids), contactRequested: stage === "contact" };
    }
    const response = intent => assets.responses[intent][lang];
    const common = () => [...SERVICES, ...(service ? ["pricing", "project_timeline", "lead"] : []), "reset"];
    function advance(action) {
        const t = copy[lang];
        if (action === "reset") { reset(); return result(copy[lang].choose, "choice", common()); }
        if (action === "decline" && ["consent", "contact"].includes(stage)) {
            stage = "details"; lead = null; return result(t.cancelled, "choice", common());
        }
        if (stage === "consent" && action === "consent") {
            stage = "contact"; return result(t.contact, "contact", ["decline", "reset"]);
        }
        if (["consent", "contact"].includes(stage)) return result(
            stage === "consent" ? t.consent : t.contact, stage,
            stage === "consent" ? ["consent", "decline", "reset"] : ["decline", "reset"]);
        if (SERVICES.includes(action)) {
            if (service !== action) { product = null; features.clear(); lead = null; }
            service = action;
            stage = service === "ecommerce" && !product ? "products" : "details";
            return result(response(service) + " " + (stage === "products" ? t.productsPrompt : guidance[lang][service] ?? t.next),
                "service", stage === "products" ? [...PRODUCTS, ...common()] : common());
        }
        if (stage === "products" && PRODUCTS.includes(action)) {
            product = action; stage = "details";
            return result(guidance[lang][product] + " " + t.options, "requirements", ["payments", "inventory", "tracking", ...common()]);
        }
        if (service === "ecommerce" && product && ["payments", "inventory", "tracking"].includes(action)) {
            if (!features.has(action)) {
                features.add(action); variation++;
            }
            return result(t.variations[(variation - 1) % t.variations.length], "requirements",
                ["payments", "inventory", "tracking", ...common()]);
        }
        if (["pricing", "project_timeline"].includes(action)) {
            const context = action === "pricing" && service === "ecommerce" ? " " + ecommercePricing[lang] : "";
            return result(response(action) + context, action, common());
        }
        if (action === "lead" && service) {
            lead = null; stage = "consent"; return result(t.consent, "consent", ["consent", "decline", "reset"]);
        }
        return result(t.choose, "clarification", common());
    }
    function current() {
        if (["consent", "contact"].includes(stage)) return advance(null);
        if (stage === "web_scope") return result(copy[lang].website, "clarification", ["web_development", "ecommerce", "reset"]);
        if (stage === "products") return result(copy[lang].productsPrompt, "service", [...PRODUCTS, ...common()]);
        if (product) return result(copy[lang].options, "requirements", ["payments", "inventory", "tracking", ...common()]);
        return result(service ? guidance[lang][service] ?? copy[lang].next : copy[lang].choose, "choice", common());
    }
    function setLanguage(code) {
        if (!LANGUAGES.includes(code)) throw new TypeError("Unsupported language");
        lang = code;
        languagePreference = code;
        const view = current();
        return { ...view, text: social[lang].switched + " " + view.text };
    }
    function clarifyContext() {
        if (!service && stage !== "web_scope")
            return { ...current(), text: social[lang].clarify, route: "clarification" };
        const view = current();
        const prompt = stage === "details" ? nextRequirement[lang][service] ?? view.text : view.text;
        return { ...view, text: social[lang].followup + " " + prompt, route: "clarification" };
    }
    function greet() {
        const text = introduced ? social[lang].greeting : social[lang].welcome;
        introduced = true;
        return { ...current(), text, route: "greeting" };
    }
    return {
        act: advance,
        reset,
        current,
        open: greet,
        setLanguage,
        submitContact(value) {
            if (stage !== "contact") throw new TypeError("Contact consent is required");
            const clean = typeof value === "string" && value.length <= 254 ? value.trim() : "";
            if (!(email.test(clean) || (phone.test(clean) && clean.replace(/\D/gu, "").length >= 7
                && clean.replace(/\D/gu, "").length <= 15))) {
                return result(copy[lang].invalid, "contact", ["decline", "reset"]);
            }
            lead = { contact: clean, service, product, features: [...features] };
            stage = "details";
            return result(copy[lang].saved + " " + response("contact"), "lead_local", common());
        },
        takeLead() {
            const value = lead; lead = null;
            return value;
        },
        reply(message) {
            if (typeof message !== "string" || message.length > 1024 || !normalize(message)
                || /[\u0000-\u0008\u000e-\u001f\u007f]/u.test(message)) throw new TypeError("Invalid message");
            const cleanMessage = message.normalize("NFKC");
            const text = normalize(cleanMessage.replace(/[\r\n]+/gu, "; "));
            if (!languagePreference) {
                // Use the substantive clause where a greeting and request use different languages.
                const evidence = text.replace(leadingHello, "");
                if (/\p{Script=Tamil}/u.test(evidence)) lang = "ta";
                else if (romanSignals.test(evidence) || evidence.split(/[^a-z]+/u).some(word => markers.has(word))) {
                    lang = "tanglish";
                } else if (englishSignals.test(evidence)) lang = "en";
            }
            if (cleanMessage.includes("@") || /\+?\p{Nd}(?:[ ()-]*\p{Nd}){6,}/u.test(cleanMessage)) {
                return { ...current(), text: copy[lang].privacy, route: "privacy" };
            }
            const chosenLanguage = languageChoice.find(([, pattern]) => pattern.test(text))?.[0];
            if (chosenLanguage) return setLanguage(chosenLanguage);
            if (["consent", "contact"].includes(stage)) return advance(null);
            if (hello.test(text) || assistantIntro.test(text)) return greet();
            if (closing.test(text)) return { ...current(), text: social[lang].closing, route: "closing" };
            if (appreciation.test(text)) return { ...current(), text: social[lang].thanks, route: "thanks" };
            if (feedback.test(text)) return { ...current(), text: social[lang].feedback, route: "feedback" };
            if (selfIntro.test(text)) return { ...current(), text: social[lang].introduction, route: "introduction" };
            if (incompleteReference.test(text) || incompleteRequest.test(text)) return clarifyContext();
            if (contactAsk.test(text)) return result(response("contact"), "business", common());
            const query = text.replace(leadingHello, "");
            if (websiteForShop.test(query)) {
                stage = "web_scope";
                return current();
            }
            if (stage === "web_scope" && shortClarification.test(query))
                return { ...current(), text: copy[lang].chooseWebsite };
            if (stage === "products" && shortClarification.test(query))
                return clarifyContext();
            if (service && shortClarification.test(query)) return clarifyContext();
            // Parse only independently recognized clauses. If any clause is unsupported,
            // preserve context and ask rather than partially guessing.
            const clauses = query.split(/\s*(?:[?;\n]+|\s+(?:and|also|மற்றும்|appuram)\s+)\s*/u).filter(Boolean);
            if (clauses.length > 1 && clauses.length <= 3) {
                const actions = clauses.map(clause => serviceIntent(clause) ?? commercialIntent(clause));
                const selected = actions.filter(action => SERVICES.includes(action));
                if (actions.every(Boolean) && selected.length <= 1 && (service || selected.length === 1)) {
                    const ordered = [...selected, ...["pricing", "project_timeline"].filter(action => actions.includes(action))];
                    const answers = ordered.map(advance);
                    if (ordered.includes("pricing") && ordered.includes("project_timeline") && service === "ecommerce") {
                        const pricing = answers[ordered.indexOf("pricing")];
                        pricing.text = response("pricing");
                        answers.at(-1).text += " " + ecommercePricing[lang];
                    }
                    return { ...answers.at(-1), route: "multi_answer", text: answers.map(answer => answer.text).join("\n\n") };
                }
                if (actions.some(Boolean)) return { ...current(), text: social[lang].clarify, route: "clarification" };
            }
            const commercial = commercialIntent(query);
            if (service && commercial) return advance(commercial);
            if (stage === "products") {
                const productText = query.replace(productPrefix, "").replace(productSuffix, "");
                const match = PRODUCTS.find(id => phrases[id]?.includes(productText) || normalize(
                    copy[lang].products[PRODUCTS.indexOf(id)]) === productText);
                if (match) return advance(match);
            }
            const requested = serviceIntent(query);
            if (requested) return advance(requested);
            const choice = copy[lang].services.findIndex(label => normalize(label) === query);
            if (choice >= 0) return advance(SERVICES[choice]);
            const classified = classify?.(message, lang);
            if (classified?.route === "ml_direct") {
                if ([...SERVICES, "pricing", "project_timeline"].includes(classified.intent)) return advance(classified.intent);
                if (typeof assets.responses[classified.intent]?.[lang] === "string") {
                    return result(response(classified.intent), "business", common());
                }
            }
            if (classified?.route === "clarification") return advance(null);
            return { ...current(), text: response("unknown"), route: "unknown_fallback" };
        },
    };
}
