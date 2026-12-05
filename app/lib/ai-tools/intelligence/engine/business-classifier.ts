export type SMBCategoryId =
  | "retail_clothing"
  | "salon_beauty"
  | "restaurant_bakery"
  | "grocery_store"
  | "wholesaler"
  | "small_manufacturer"
  | "service_business"
  | "other_smb";

export interface BusinessCategoryProfile {
  id: SMBCategoryId;
  displayName: string;
  inventoryRelevance: "high" | "perishable" | "low" | "raw_and_finished";
  laborSensitivity: "high" | "moderate";
  creditCycleSensitivity: "high" | "moderate" | "low";
  typicalCostDriver: "stock_cogs" | "staff_and_rent" | "ingredients_and_wastage" | "raw_materials_and_power" | "payroll_utilization";
  indianOperatingContext: string;
  domainFocusAreas: string[];
  safeInventoryCoverThresholdMonths: number | null;
}

export const SMB_CATEGORY_PROFILES: Record<SMBCategoryId, BusinessCategoryProfile> = {
  retail_clothing: {
    id: "retail_clothing",
    displayName: "Retail & Clothing Shops",
    inventoryRelevance: "high",
    laborSensitivity: "moderate",
    creditCycleSensitivity: "low",
    typicalCostDriver: "stock_cogs",
    indianOperatingContext:
      "Subject to seasonal/festive buying cycles (Diwali, Pongal, wedding seasons), size/design dead-stock lock-up, and end-of-season markdown erosion.",
    domainFocusAreas: [
      "Size-color dead-stock liquidation",
      "Festive markdown & bundle discipline",
      "Rent-to-footfall productivity",
    ],
    safeInventoryCoverThresholdMonths: 3.5,
  },
  salon_beauty: {
    id: "salon_beauty",
    displayName: "Salons & Beauty Businesses",
    inventoryRelevance: "low",
    laborSensitivity: "high",
    creditCycleSensitivity: "low",
    typicalCostDriver: "staff_and_rent",
    indianOperatingContext:
      "High fixed rent and stylist/beautician payroll relative to material cost; off-peak weekday chair utilization and service-to-retail attach rate drive surplus.",
    domainFocusAreas: [
      "Weekday off-peak chair utilization",
      "Stylist incentive & payroll productivity",
      "Consumables wastage & home-care retail upsell",
    ],
    safeInventoryCoverThresholdMonths: 2.5,
  },
  restaurant_bakery: {
    id: "restaurant_bakery",
    displayName: "Restaurants & Bakeries",
    inventoryRelevance: "perishable",
    laborSensitivity: "high",
    creditCycleSensitivity: "low",
    typicalCostDriver: "ingredients_and_wastage",
    indianOperatingContext:
      "Perishable daily raw materials (dairy, produce, flour), LPG/power costs, kitchen staff overhead, and aggregator commission leakage on delivery orders.",
    domainFocusAreas: [
      "Daily prep wastage & portion standardization",
      "Aggregator commission vs. direct repeat orders",
      "Menu engineering around high-margin items",
    ],
    safeInventoryCoverThresholdMonths: 0.75,
  },
  grocery_store: {
    id: "grocery_store",
    displayName: "Grocery & Kirana Stores",
    inventoryRelevance: "perishable",
    laborSensitivity: "moderate",
    creditCycleSensitivity: "moderate",
    typicalCostDriver: "stock_cogs",
    indianOperatingContext:
      "High-volume, thin-margin FMCG/staples mix where supplier credit terms, expiry shrinkage, and neighborhood khata (credit) recovery decide cash health.",
    domainFocusAreas: [
      "Fast vs. slow SKU shelf-space allocation",
      "Near-expiry & spoilage prevention",
      "Margin mix shift toward higher-margin staples/private labels",
    ],
    safeInventoryCoverThresholdMonths: 1.5,
  },
  wholesaler: {
    id: "wholesaler",
    displayName: "Wholesalers & Distributors",
    inventoryRelevance: "high",
    laborSensitivity: "moderate",
    creditCycleSensitivity: "high",
    typicalCostDriver: "stock_cogs",
    indianOperatingContext:
      "Operates on thin per-unit spreads and high working capital tied up in bulk stock and B2B retailer receivables (30–60+ day credit cycles).",
    domainFocusAreas: [
      "Retailer credit receivable aging & cash cycle",
      "Minimum order quantity & freight recovery",
      "Cash-discount trade-offs with suppliers",
    ],
    safeInventoryCoverThresholdMonths: 2.5,
  },
  small_manufacturer: {
    id: "small_manufacturer",
    displayName: "Small Manufacturers & Workshops",
    inventoryRelevance: "raw_and_finished",
    laborSensitivity: "high",
    creditCycleSensitivity: "high",
    typicalCostDriver: "raw_materials_and_power",
    indianOperatingContext:
      "Raw material price volatility, machine/power downtime, scrap loss, and B2B buyer payment delays squeeze monthly working capital.",
    domainFocusAreas: [
      "Raw material scrap & batch yield tracking",
      "Job-order pricing against current input rates",
      "B2B invoice collection & WIP inventory turn",
    ],
    safeInventoryCoverThresholdMonths: 3.0,
  },
  service_business: {
    id: "service_business",
    displayName: "Service Businesses & Agencies",
    inventoryRelevance: "low",
    laborSensitivity: "high",
    creditCycleSensitivity: "high",
    typicalCostDriver: "payroll_utilization",
    indianOperatingContext:
      "Minimal physical inventory; team payroll, billable utilization, scope creep, and delayed client milestone payments dominate profitability and cash flow.",
    domainFocusAreas: [
      "Billable utilization & project scope guardrails",
      "Recurring retainer conversion",
      "Invoice milestone collection speed",
    ],
    safeInventoryCoverThresholdMonths: null,
  },
  other_smb: {
    id: "other_smb",
    displayName: "Other Small / Medium Business",
    inventoryRelevance: "high",
    laborSensitivity: "moderate",
    creditCycleSensitivity: "moderate",
    typicalCostDriver: "stock_cogs",
    indianOperatingContext:
      "General Indian SMB operating profile focused on unit contribution, fixed overhead coverage, and cash liquidity.",
    domainFocusAreas: [
      "Gross margin visibility by product/service line",
      "Fixed overhead discipline",
      "Cash reserve resilience",
    ],
    safeInventoryCoverThresholdMonths: 3.0,
  },
};

const KEYWORD_RULES: { id: SMBCategoryId; keywords: string[] }[] = [
  {
    id: "retail_clothing",
    keywords: [
      "retail",
      "clothing",
      "apparel",
      "garment",
      "boutique",
      "textile",
      "saree",
      "fashion",
      "footwear",
      "storefront",
    ],
  },
  {
    id: "salon_beauty",
    keywords: [
      "salon",
      "beauty",
      "parlour",
      "parlor",
      "spa",
      "grooming",
      "hair",
      "cosmetic",
      "wellness",
    ],
  },
  {
    id: "restaurant_bakery",
    keywords: [
      "restaurant",
      "bakery",
      "cafe",
      "kitchen",
      "food",
      "hotel",
      "sweet",
      "catering",
      "cloud kitchen",
      "tea",
    ],
  },
  {
    id: "grocery_store",
    keywords: [
      "grocery",
      "kirana",
      "supermarket",
      "provision",
      "mart",
      "departmental",
      "dairy",
      "fruits",
      "vegetables",
    ],
  },
  {
    id: "wholesaler",
    keywords: [
      "wholesaler",
      "wholesale",
      "distributor",
      "distribution",
      "trading",
      "trader",
      "stockist",
      "b2b supply",
    ],
  },
  {
    id: "small_manufacturer",
    keywords: [
      "manufacturer",
      "manufacturing",
      "factory",
      "workshop",
      "fabrication",
      "mill",
      "packaging unit",
      "production",
      "artisan",
    ],
  },
  {
    id: "service_business",
    keywords: [
      "service",
      "agency",
      "consult",
      "repair",
      "clinic",
      "maintenance",
      "studio",
      "tuition",
      "freelance",
      "software",
      "logistics",
    ],
  },
];

export function classifyBusinessCategory(
  rawCategory: string | undefined | null
): BusinessCategoryProfile {
  const value = (rawCategory ?? "").trim();
  if (!value) {
    return SMB_CATEGORY_PROFILES.other_smb;
  }

  // Exact ID match
  if (value in SMB_CATEGORY_PROFILES) {
    return SMB_CATEGORY_PROFILES[value as SMBCategoryId];
  }

  const lower = value.toLowerCase();

  // Exact display name match
  for (const profile of Object.values(SMB_CATEGORY_PROFILES)) {
    if (profile.displayName.toLowerCase() === lower) {
      return profile;
    }
  }

  // Keyword matching
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return SMB_CATEGORY_PROFILES[rule.id];
    }
  }

  return SMB_CATEGORY_PROFILES.other_smb;
}
