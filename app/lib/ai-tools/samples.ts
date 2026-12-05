import type { BusinessDoctorInput } from "./intelligence/business-doctor-engine";
import type { ProfitIntelligenceInput } from "./intelligence/profit-intelligence-engine";
import { DEFAULT_PROFIT_CONSTRAINTS } from "./intelligence/engine/scenario-ranking-engine";

export interface SamplePreset<T> {
  id: string;
  label: string;
  badge: string;
  description: string;
  data: T;
}

export const EMPTY_BUSINESS_DOCTOR_INPUT: BusinessDoctorInput = {
  businessCategory: "",
  monthlyRevenue: null,
  productOrServiceCosts: null,
  operatingExpenses: null,
  employeeExpenses: null,
  inventoryValue: null,
  inventoryTurnoverDays: null,
  slowMovingInventoryPct: null,
  inventoryNotes: "",
  cashOnHand: null,
  monthlyLoanEmi: null,
  receivableDays: null,
  selectedChallenges: [],
  customChallenges: "",
  selectedGoals: [],
  customGoals: "",
};

export const BUSINESS_DOCTOR_SAMPLES: SamplePreset<BusinessDoctorInput>[] = [
  {
    id: "retail-clothing",
    label: "Clothing Shop",
    badge: "Sample Data",
    description: "Illustrative apparel boutique with seasonal inventory buildup.",
    data: {
      businessCategory: "Retail & Clothing Shops",
      monthlyRevenue: 680000,
      productOrServiceCosts: 365000,
      operatingExpenses: 118000,
      employeeExpenses: 112000,
      inventoryValue: 1380000,
      inventoryTurnoverDays: 110,
      slowMovingInventoryPct: 26,
      inventoryNotes: "Post-festive size S/XXL stock moving slowly.",
      cashOnHand: 210000,
      monthlyLoanEmi: 28000,
      receivableDays: 5,
      selectedChallenges: [
        "Slow-moving or excess inventory",
        "Heavy discounting reducing profits",
      ],
      customChallenges: "Blanket weekend discounts reduce margins on fresh stock.",
      selectedGoals: [
        "Improve net profit margin",
        "Accelerate inventory turnover",
        "Optimize pricing & reduce discounting",
      ],
      customGoals: "Free up working capital locked in aged stock over the next quarter.",
    },
  },
  {
    id: "salon-beauty",
    label: "Salon & Beauty",
    badge: "Sample Data",
    description: "Illustrative neighborhood salon with high fixed rent & stylist payroll.",
    data: {
      businessCategory: "Salons & Beauty Businesses",
      monthlyRevenue: 340000,
      productOrServiceCosts: 58000,
      operatingExpenses: 115000,
      employeeExpenses: 155000,
      inventoryValue: 120000,
      inventoryTurnoverDays: 65,
      slowMovingInventoryPct: 12,
      inventoryNotes: "Hair serums and treatment kits stocked quarterly.",
      cashOnHand: 75000,
      monthlyLoanEmi: 24000,
      receivableDays: 0,
      selectedChallenges: [
        "High payroll-to-revenue pressure",
        "Thin or unpredictable profit margins",
      ],
      customChallenges: "Tuesday–Thursday mornings have empty chairs while staff cost is fixed.",
      selectedGoals: [
        "Improve net profit margin",
        "Stabilize monthly cash reserves",
      ],
      customGoals: "Improve weekday chair utilization and sell treatment packages.",
    },
  },
  {
    id: "restaurant-bakery",
    label: "Restaurant / Bakery",
    badge: "Sample Data",
    description: "Illustrative urban cafe & bakery with aggregator delivery orders.",
    data: {
      businessCategory: "Restaurants & Bakeries",
      monthlyRevenue: 520000,
      productOrServiceCosts: 225000,
      operatingExpenses: 155000,
      employeeExpenses: 132000,
      inventoryValue: 115000,
      inventoryTurnoverDays: 18,
      slowMovingInventoryPct: 10,
      inventoryNotes: "Daily dairy, flour, and packaging supplies.",
      cashOnHand: 95000,
      monthlyLoanEmi: 32000,
      receivableDays: 3,
      selectedChallenges: [
        "Rising operating or vendor costs",
        "Thin or unpredictable profit margins",
      ],
      customChallenges: "Delivery app commissions and end-of-day pastry wastage cut margins.",
      selectedGoals: [
        "Control operating & vendor expenses",
        "Improve net profit margin",
      ],
      customGoals: "Shift repeat delivery buyers to direct takeaway orders.",
    },
  },
  {
    id: "wholesaler-distributor",
    label: "Wholesaler (B2B)",
    badge: "Sample Data",
    description: "Illustrative FMCG / goods distributor with 52-day retailer credit.",
    data: {
      businessCategory: "Wholesalers & Distributors",
      monthlyRevenue: 1850000,
      productOrServiceCosts: 1560000,
      operatingExpenses: 115000,
      employeeExpenses: 95000,
      inventoryValue: 2600000,
      inventoryTurnoverDays: 50,
      slowMovingInventoryPct: 14,
      inventoryNotes: "Bulk godown inventory across 38 SKUs.",
      cashOnHand: 180000,
      monthlyLoanEmi: 65000,
      receivableDays: 52,
      selectedChallenges: [
        "Cash flow timing gaps",
        "Thin or unpredictable profit margins",
      ],
      customChallenges: "Retailers delay bill settlements beyond 45 days.",
      selectedGoals: [
        "Stabilize monthly cash reserves",
        "Control operating & vendor expenses",
      ],
      customGoals: "Speed up collections and cut overdue credit exposure.",
    },
  },
];

export const DEFAULT_PROFIT_INPUT: ProfitIntelligenceInput = {
  productName: "Cotton Kurta Set — Retail SKU (Sample)",
  unitCost: 420,
  fulfillmentCostPerUnit: 55,
  sellingPrice: 950,
  discountPercent: 10,
  monthlyFixedExpenses: 145000,
  monthlySalesVolume: 520,
  scenarioAdjustments: {
    priceDeltaPct: 5,
    discountReductionPctPoints: 4,
    unitCostDeltaPct: -3,
    volumeDeltaPct: 8,
    fixedOpexDeltaPct: 0,
  },
  decisionGoal: "maximize_net_profit",
  decisionConstraints: DEFAULT_PROFIT_CONSTRAINTS,
};

export const PROFIT_INTELLIGENCE_SAMPLES: SamplePreset<ProfitIntelligenceInput>[] = [
  {
    id: "retail-sku",
    label: "Clothing SKU",
    badge: "Sample Preset",
    description: "Apparel SKU with 10% average discount and shop fixed overhead.",
    data: DEFAULT_PROFIT_INPUT,
  },
  {
    id: "bakery-combo",
    label: "Bakery Box / Combo",
    badge: "Sample Preset",
    description: "High-frequency bakery pack with aggregator/packaging cost.",
    data: {
      productName: "Celebration Pastry Box (Sample)",
      unitCost: 240,
      fulfillmentCostPerUnit: 65,
      sellingPrice: 550,
      discountPercent: 12,
      monthlyFixedExpenses: 165000,
      monthlySalesVolume: 1100,
      scenarioAdjustments: {
        priceDeltaPct: 5,
        discountReductionPctPoints: 5,
        unitCostDeltaPct: -4,
        volumeDeltaPct: 10,
        fixedOpexDeltaPct: 0,
      },
      decisionGoal: "lower_breakeven",
      decisionConstraints: DEFAULT_PROFIT_CONSTRAINTS,
    },
  },
  {
    id: "salon-package",
    label: "Salon Facial Package",
    badge: "Sample Preset",
    description: "Service package with low material cost and high fixed rent/staff bills.",
    data: {
      productName: "Signature Hair & Skin Ritual (Sample)",
      unitCost: 320,
      fulfillmentCostPerUnit: 80,
      sellingPrice: 2200,
      discountPercent: 15,
      monthlyFixedExpenses: 240000,
      monthlySalesVolume: 185,
      scenarioAdjustments: {
        priceDeltaPct: 4,
        discountReductionPctPoints: 6,
        unitCostDeltaPct: -2,
        volumeDeltaPct: 10,
        fixedOpexDeltaPct: -5,
      },
      decisionGoal: "eliminate_discount_leakage",
      decisionConstraints: DEFAULT_PROFIT_CONSTRAINTS,
    },
  },
];
