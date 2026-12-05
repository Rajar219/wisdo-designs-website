export type AIToolsLanguage = "en" | "ta" | "tanglish";

export interface AIToolsDictionary {
  languageLabel: string;
  modeSimple: string;
  modeAdvanced: string;
  modeSimpleHint: string;
  modeAdvancedHint: string;
  onboardingTitle: string;
  onboardingSteps: [string, string, string];
  honestIntelligenceBanner: string;
  businessDoctor: {
    title: string;
    subtitle: string;
    runButton: string;
    simpleCategoryLabel: string;
    simpleRevenueLabel: string;
    simpleCogsLabel: string;
    simpleOpexLabel: string;
    simplePayrollLabel: string;
    simpleInventoryLabel: string;
    simpleCashLabel: string;
    simpleEmiLabel: string;
    simpleGoalsLabel: string;
    simpleChallengesLabel: string;
    findingsHeading: string;
    recommendationsHeading: string;
    evidenceLabel: string;
    assumptionsLabel: string;
    limitationsLabel: string;
  };
  profitIntelligence: {
    title: string;
    subtitle: string;
    simpleProductLabel: string;
    simpleUnitCostLabel: string;
    simpleSellingPriceLabel: string;
    simpleDiscountLabel: string;
    simpleFixedBillsLabel: string;
    simpleMonthlyUnitsLabel: string;
    rankedScenariosHeading: string;
    noDemandPredictionNote: string;
  };
  categories: Record<string, string>;
}

export const AI_TOOLS_I18N: Record<AIToolsLanguage, AIToolsDictionary> = {
  en: {
    languageLabel: "English",
    modeSimple: "Simple Mode",
    modeAdvanced: "Advanced Analysis",
    modeSimpleHint: "Plain everyday business terms — no accounting jargon.",
    modeAdvancedHint: "Full granular inputs, ratios, assumptions & adapter telemetry.",
    onboardingTitle: "Quick 3-Step Business Check",
    onboardingSteps: [
      "1. Pick your business type",
      "2. Enter rough monthly numbers in ₹",
      "3. Review prioritized plain-English actions",
    ],
    honestIntelligenceBanner:
      "Explainable Diagnostic Prototype: Uses exact arithmetic and Indian SMB domain rules grounded in your inputs. Trained ML models are not yet connected.",
    businessDoctor: {
      title: "Business Doctor AI",
      subtitle: "Identify profit leaks, cost pressure, stock risks, and practical next steps.",
      runButton: "Analyze My Business",
      simpleCategoryLabel: "What kind of business do you run?",
      simpleRevenueLabel: "Total Monthly Sales (₹)",
      simpleCogsLabel: "Cost of Stock / Raw Materials Sold (₹)",
      simpleOpexLabel: "Shop Rent, Electricity & Monthly Bills (₹)",
      simplePayrollLabel: "Total Staff Salaries & Wages (₹)",
      simpleInventoryLabel: "Current Unsold Stock Value (₹)",
      simpleCashLabel: "Cash / Bank Balance Available (₹, optional)",
      simpleEmiLabel: "Monthly Loan / EMI Payments (₹, optional)",
      simpleGoalsLabel: "What is your main goal right now?",
      simpleChallengesLabel: "What is troubling your business most?",
      findingsHeading: "Key Diagnostic Findings",
      recommendationsHeading: "Prioritized Action Plan",
      evidenceLabel: "Supporting Evidence",
      assumptionsLabel: "Assumptions",
      limitationsLabel: "Limitations",
    },
    profitIntelligence: {
      title: "Profit Intelligence AI",
      subtitle: "See your real per-item profit, break-even sales target, and best profit improvement options.",
      simpleProductLabel: "Item or Service Name",
      simpleUnitCostLabel: "Your Cost per Item (₹)",
      simpleSellingPriceLabel: "Selling Price per Item (₹)",
      simpleDiscountLabel: "Average Discount Given (%)",
      simpleFixedBillsLabel: "Total Monthly Fixed Bills & Salaries (₹)",
      simpleMonthlyUnitsLabel: "How Many Items You Sell per Month",
      rankedScenariosHeading: "Ranked Profit Improvement Options",
      noDemandPredictionNote:
        "Deterministic decision support only: customer demand changes are NOT guessed without historical sales data.",
    },
    categories: {
      retail_clothing: "Retail & Clothing Shop",
      salon_beauty: "Salon & Beauty Parlour",
      restaurant_bakery: "Restaurant, Cafe & Bakery",
      grocery_store: "Grocery & Kirana Store",
      wholesaler: "Wholesaler & Distributor",
      small_manufacturer: "Small Manufacturer / Workshop",
      service_business: "Service Business / Agency",
      other_smb: "Other Small / Medium Business",
    },
  },
  ta: {
    languageLabel: "தமிழ்",
    modeSimple: "எளிய முறை",
    modeAdvanced: "விரிவான பகுப்பாய்வு",
    modeSimpleHint: "கணக்கியல் சொற்கள் இல்லாமல் எளிய வணிக விவரங்கள்.",
    modeAdvancedHint: "முழு நிதி விகிதங்கள், அனுமானங்கள் மற்றும் தொழில்நுட்ப விவரங்கள்.",
    onboardingTitle: "எளிய 3-படி வணிக ஆய்வு",
    onboardingSteps: [
      "1. உங்கள் வணிக வகையைத் தேர்ந்தெடுக்கவும்",
      "2. தோராயமான மாதாந்திர ₹ விவரங்களை உள்ளிடவும்",
      "3. தெளிவான செயல் திட்டத்தைப் பெறவும்",
    ],
    honestIntelligenceBanner:
      "விளக்கக்கூடிய ஆய்வு மாதிரி: உங்கள் உள்ளீடுகளின் அடிப்படையில் துல்லியமான கணக்கீடு மற்றும் வணிக விதிகளைப் பயன்படுத்துகிறது. பயிற்சி பெற்ற ML மாதிரிகள் இன்னும் இணைக்கப்படவில்லை.",
    businessDoctor: {
      title: "Business Doctor AI",
      subtitle: "லாபக் குறைபாடு, செலவு அழுத்தம் மற்றும் சரக்கு அபாயங்களை கண்டறியுங்கள்.",
      runButton: "என் வணிகத்தை ஆய்வு செய்",
      simpleCategoryLabel: "உங்கள் வணிக வகை என்ன?",
      simpleRevenueLabel: "மாதாந்திர மொத்த விற்பனை (₹)",
      simpleCogsLabel: "பொருட்கள் / மூலப்பொருள் கொள்முதல் செலவு (₹)",
      simpleOpexLabel: "கடை வாடகை, மின்சாரம் & மாதாந்திர பில்கள் (₹)",
      simplePayrollLabel: "பணியாளர் சம்பளம் (₹)",
      simpleInventoryLabel: "கையிருப்பில் உள்ள சரக்கு மதிப்பு (₹)",
      simpleCashLabel: "கையில் / வங்கியில் உள்ள பணம் (₹, விருப்பம்)",
      simpleEmiLabel: "மாதாந்திர கடன் / EMI தவணை (₹, விருப்பம்)",
      simpleGoalsLabel: "உங்கள் தற்போதைய முக்கிய இலக்கு என்ன?",
      simpleChallengesLabel: "தற்போது உள்ள முக்கிய சவால்கள் என்ன?",
      findingsHeading: "முக்கிய ஆய்வு முடிவுகள்",
      recommendationsHeading: "முன்னுரிமை செயல் திட்டம்",
      evidenceLabel: "ஆதாரத் தரவு",
      assumptionsLabel: "அனுமானங்கள்",
      limitationsLabel: "வரம்புகள்",
    },
    profitIntelligence: {
      title: "Profit Intelligence AI",
      subtitle: "ஒரு பொருளின் உண்மையான லாபம், நஷ்டமில்லா விற்பனை இலக்கு மற்றும் சிறந்த லாப வழிகளைப் பாருங்கள்.",
      simpleProductLabel: "பொருள் அல்லது சேவையின் பெயர்",
      simpleUnitCostLabel: "ஒரு பொருளின் அடக்க விலை (₹)",
      simpleSellingPriceLabel: "விற்பனை விலை (₹)",
      simpleDiscountLabel: "சராசரி தள்ளுபடி (%)",
      simpleFixedBillsLabel: "மாதாந்திர நிலையான செலவுகள் & சம்பளம் (₹)",
      simpleMonthlyUnitsLabel: "மாதம் விற்கப்படும் எண்ணிக்கை",
      rankedScenariosHeading: "வரிசைப்படுத்தப்பட்ட லாப மேம்பாட்டு வழிகள்",
      noDemandPredictionNote:
        "துல்லியமான கணக்கீடு மட்டுமே: பழைய விற்பனைத் தரவு இல்லாமல் வாடிக்கையாளர் தேவை மாற்றம் கணிக்கப்படாது.",
    },
    categories: {
      retail_clothing: "சில்லறை & ஆடை கடை (Retail & Clothing)",
      salon_beauty: "சலூன் & அழகு நிலையம் (Salon & Beauty)",
      restaurant_bakery: "உணவகம் & பேக்கரி (Restaurant & Bakery)",
      grocery_store: "மளிகை & கிரானா கடை (Grocery Store)",
      wholesaler: "மொத்த விற்பனையாளர் (Wholesaler)",
      small_manufacturer: "சிறு உற்பத்தியாளர் (Small Manufacturer)",
      service_business: "சேவை வணிகம் (Service Business)",
      other_smb: "பிற சிறு / நடுத்தர வணிகம்",
    },
  },
  tanglish: {
    languageLabel: "Tanglish",
    modeSimple: "Simple Mode",
    modeAdvanced: "Advanced Analysis",
    modeSimpleHint: "Accounting terms illama simple business language.",
    modeAdvancedHint: "Full ratios, constraints, assumptions & engine details.",
    onboardingTitle: "Quick 3-Step Business Check",
    onboardingSteps: [
      "1. Unga business type select pannunga",
      "2. Monthly sales & cost ₹ la podunga",
      "3. Clear next-step actions paarunga",
    ],
    honestIntelligenceBanner:
      "Explainable Diagnostic Prototype: Unga exact numbers base panni arithmetic & SMB rules use pannudhu. Trained ML models inime connect aagum.",
    businessDoctor: {
      title: "Business Doctor AI",
      subtitle: "Profit leak, high expenses, stock risk & practical next steps therinjukonga.",
      runButton: "Business Check Pannunga",
      simpleCategoryLabel: "Neenga enna business nadathureenga?",
      simpleRevenueLabel: "Maasa Total Sales (₹)",
      simpleCogsLabel: "Purchase / Material Cost (₹)",
      simpleOpexLabel: "Shop Rent, EB & Daily Bills (₹)",
      simplePayrollLabel: "Staff Sambalam Total (₹)",
      simpleInventoryLabel: "Stock Value ippo kaila irukradhu (₹)",
      simpleCashLabel: "Bank / Hand Cash Reserve (₹, optional)",
      simpleEmiLabel: "Maasa Loan / EMI (₹, optional)",
      simpleGoalsLabel: "Ippo unga main target enna?",
      simpleChallengesLabel: "Business la ippo enna main problem?",
      findingsHeading: "Main Diagnostic Findings",
      recommendationsHeading: "Priority Action Plan",
      evidenceLabel: "Exact Evidence",
      assumptionsLabel: "Assumptions",
      limitationsLabel: "Limitations",
    },
    profitIntelligence: {
      title: "Profit Intelligence AI",
      subtitle: "Oru item la evlo profit, break-even target & best profit plan paarunga.",
      simpleProductLabel: "Item / Service Name",
      simpleUnitCostLabel: "Oru item cost (₹)",
      simpleSellingPriceLabel: "Selling price (₹)",
      simpleDiscountLabel: "Average discount (%)",
      simpleFixedBillsLabel: "Maasa fixed rent & salary (₹)",
      simpleMonthlyUnitsLabel: "Maasam evlo pieces sale aagudhu",
      rankedScenariosHeading: "Best Profit Improvement Plans (Ranked)",
      noDemandPredictionNote:
        "Exact math calculation mattum: past sales history illama customer demand change-a guess panna maatom.",
    },
    categories: {
      retail_clothing: "Retail & Clothing Shop",
      salon_beauty: "Salon & Beauty Parlour",
      restaurant_bakery: "Restaurant & Bakery",
      grocery_store: "Grocery / Kirana Store",
      wholesaler: "Wholesaler / Distributor",
      small_manufacturer: "Small Manufacturer / Unit",
      service_business: "Service Business / Agency",
      other_smb: "Other SMB",
    },
  },
};
