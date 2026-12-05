import { formatINR, formatNumber, formatPercent } from "../../format";
import type {
  BusinessCategoryProfile,
  SMBCategoryId,
} from "./business-classifier";
import type { FinancialIntelligenceSnapshot } from "./financial-intelligence";
import type { RiskAssessmentResult } from "./risk-assessment-engine";

export type RecommendationPriority = "critical" | "high" | "medium";

export interface GroundedRecommendation {
  id: string;
  priority: RecommendationPriority;
  title: string;
  plainSummary: string;
  firstConcreteStep: string;
  categoryContext: string;
  layer: "knowledge_based_grounded";
  supportingEvidence: string[];
  assumptions: string[];
  limitations: string[];
}

export interface GoalConflictNotice {
  id: string;
  conflictingGoals: [string, string];
  explanation: string;
  resolutionStrategy: string;
  supportingEvidence: string[];
}

export interface ActionPlanStep {
  horizon: "Week 1–2 (Immediate)" | "Days 15–45 (Stabilize)" | "Days 46–90 (Grow)";
  actionTitle: string;
  plainDetail: string;
  linkedEvidence: string;
}

export interface RecommendationEngineOutput {
  layer: "knowledge_based_grounded";
  mlRankingStatus: "pending_trained_model";
  goalConflicts: GoalConflictNotice[];
  recommendations: GroundedRecommendation[];
  actionPlan: ActionPlanStep[];
}

const CATEGORY_SPECIFIC_PLAYS: Record<
  SMBCategoryId,
  {
    marginPlay: { title: string; summary: string; step: string };
    costPlay: { title: string; summary: string; step: string };
    growthPlay: { title: string; summary: string; step: string };
  }
> = {
  retail_clothing: {
    marginPlay: {
      title: "Stop flat store-wide discounts; bundle slow sizes with full-price arrivals",
      summary:
        "In clothing retail, blanket percentage discounts destroy margin on fast-moving sizes. Replace store-wide sales with targeted clearance racks for odd sizes (S/XXL) and combo offers.",
      step: "Tag items unsold for 60+ days and move only those SKUs into a dedicated clearance bundle.",
    },
    costPlay: {
      title: "Tighten pre-season stock ordering by size ratio",
      summary:
        "Over-buying slower sizes locks cash in dead stock and forces end-of-season markdowns.",
      step: "Review the last 60 days of bill history and cut reorder quantities by 25% on slow sizes.",
    },
    growthPlay: {
      title: "Build WhatsApp VIP previews for repeat local shoppers",
      summary:
        "Announcing fresh festive and wedding arrivals to repeat buyers on WhatsApp lifts full-price sell-through without ad spend.",
      step: "Send a curated 5-item new-arrival lookbook to your top 50 past customers this week.",
    },
  },
  salon_beauty: {
    marginPlay: {
      title: "Shift focus to high-margin treatment packages & home-care retail",
      summary:
        "Salons earn far better contribution on facials, hair-care rituals, and take-home serums than standalone basic cuts.",
      step: "Introduce a 3-visit maintenance package and recommend one home-care product per treatment.",
    },
    costPlay: {
      title: "Align staff shift overlap & product back-bar wastage with peak hours",
      summary:
        "Salon profitability depends heavily on stylist payroll productivity and measured chemical/cream usage per service.",
      step: "Track Tuesday–Thursday morning chair occupancy and introduce mid-week off-peak value slots instead of cutting prices on weekends.",
    },
    growthPlay: {
      title: "Launch 4-week rebooking reminders before clients leave the chair",
      summary:
        "Shortening repeat intervals from 7 weeks to 4–5 weeks raises monthly revenue without hiring extra staff or paying more rent.",
      step: "Book the next touch-up appointment at checkout with a small loyalty perk.",
    },
  },
  restaurant_bakery: {
    marginPlay: {
      title: "Re-price aggregator delivery menus & nudge repeat buyers to direct orders",
      summary:
        "Food delivery platform commissions (often 20–30%) plus packaging can wipe out net profit on low-margin dishes.",
      step: "Include a QR card inside delivery bags offering free add-on or 5% perk on direct WhatsApp/phone takeaway orders.",
    },
    costPlay: {
      title: "Measure daily ingredient wastage and standardize portion scoops",
      summary:
        "Perishable dairy, oil, and bakery prep losses silently inflate food cost %, especially on low-footfall weekdays.",
      step: "Weigh end-of-day unsold bakery/prep items for 7 days and adjust batch quantities for Mon–Wed.",
    },
    growthPlay: {
      title: "Highlight top-5 highest-margin signature dishes & beverage pairings",
      summary:
        "High-margin beverages, desserts, and combo meals boost average bill value without increasing kitchen overhead.",
      step: "Train counter staff to suggest one profitable add-on drink or dessert with every main order.",
    },
  },
  grocery_store: {
    marginPlay: {
      title: "Reclaim shelf space from ultra-low-margin staples toward high-margin dry goods",
      summary:
        "Packaged staples and oil carry razor-thin spreads; margins recover when snacks, spices, personal care, and house-packed grains get eye-level placement.",
      step: "Track your top 20 highest-margin items and place them at billing-counter eye level.",
    },
    costPlay: {
      title: "Audit near-expiry stock weekly & tighten neighborhood credit (khata)",
      summary:
        "Spoilage and overdue informal customer credit drain working capital faster than rent in kirana and grocery stores.",
      step: "Run a Saturday morning expiry check and cap overdue khata balances before extending fresh credit.",
    },
    growthPlay: {
      title: "Offer scheduled WhatsApp monthly ration basket subscriptions",
      summary:
        "Locking in recurring monthly household orders stabilizes cash inflow and improves purchase planning with distributors.",
      step: "Offer free local delivery on monthly ₹2,500+ staple lists sent on WhatsApp.",
    },
  },
  wholesaler: {
    marginPlay: {
      title: "Enforce minimum order quantities (MOQ) & recover local freight on small drops",
      summary:
        "Small ad-hoc deliveries eat wholesale spreads through transport and loading labor.",
      step: "Set a clear order threshold for free delivery and pass nominal transport fees on micro-orders.",
    },
    costPlay: {
      title: "Separate cash-discount buyers from 45-day credit buyers",
      summary:
        "Giving the same wholesale rate to slow-paying retailers erodes your own working capital and forces costly credit borrowing.",
      step: "Offer a small 1.5–2% prompt-payment incentive for UPI/NEFT within 7 days and pause supplies past agreed credit days.",
    },
    growthPlay: {
      title: "Focus route sales on retailers with high repeat frequency & clean payment history",
      summary:
        "Expanding volume with slow payers worsens cash flow; growing share-of-wallet with reliable accounts compounds cash safely.",
      step: "Rank top 20 B2B buyers by payment speed and introduce one complementary SKU line to the fastest payers.",
    },
  },
  small_manufacturer: {
    marginPlay: {
      title: "Re-quote job prices using live raw material rates, not last quarter's cost sheet",
      summary:
        "Input material and power cost increases quickly turn fixed-rate B2B orders unprofitable if quotes aren't indexed.",
      step: "Recalculate material + labor + power cost per unit on your top 5 products using this month's supplier bills.",
    },
    costPlay: {
      title: "Measure batch scrap, rework hours, and raw material off-cuts",
      summary:
        "Reducing material wastage by even a few percentage points flows directly to net operating surplus.",
      step: "Log scrap weight and rework causes on the shop floor for two weeks.",
    },
    growthPlay: {
      title: "Collect 30–40% advance on custom batches to fund raw material purchases",
      summary:
        "Milestone advances reduce reliance on working-capital loans and protect against order cancellations.",
      step: "Update standard proforma invoices to require booking advance before raw material dispatch.",
    },
  },
  service_business: {
    marginPlay: {
      title: "Convert one-off project clients into monthly care / retainer plans",
      summary:
        "One-time projects create unpredictable billing gaps while team payroll remains fixed every month.",
      step: "Package ongoing support, updates, or maintenance into a fixed monthly retainer tier for recent clients.",
    },
    costPlay: {
      title: "Track unbilled extra scope and engineer/staff hours per client",
      summary:
        "In service businesses, scope creep silently pushes payroll share above sustainable levels without showing up as a separate bill.",
      step: "Review active client jobs this month and compare hours spent against quoted fees.",
    },
    growthPlay: {
      title: "Standardize milestone invoicing (50% advance / 50% on delivery)",
      summary:
        "Waiting 30–60 days after project completion creates cash crunches even in profitable months.",
      step: "Link project kickoff exclusively to receipt of the initial milestone invoice.",
    },
  },
  other_smb: {
    marginPlay: {
      title: "Review unit contribution on your top-selling offerings",
      summary:
        "Focus selling effort on products or services that leave strong contribution after direct costs and discounts.",
      step: "List your top 5 offerings by sales and verify net profit per unit using Profit Intelligence AI.",
    },
    costPlay: {
      title: "Audit top 3 recurring monthly bills and vendor contracts",
      summary:
        "Even small reductions in fixed rent, utilities, or supplier terms directly improve monthly surplus.",
      step: "Inspect last month's bank/UPI statement and flag any unused subscriptions or over-billed utilities.",
    },
    growthPlay: {
      title: "Prioritize repeat sales from existing satisfied customers",
      summary:
        "Repeat business costs far less than acquiring cold leads and stabilizes monthly revenue.",
      step: "Follow up with your top 20 customers from the past 90 days with a clear reorder or service check-in.",
    },
  },
};

export function detectGoalConflicts(params: {
  selectedGoals: string[];
  customGoals: string;
  selectedChallenges: string[];
  finance: FinancialIntelligenceSnapshot;
}): GoalConflictNotice[] {
  const conflicts: GoalConflictNotice[] = [];
  const goalsLower = [
    ...params.selectedGoals,
    params.customGoals,
  ]
    .join(" | ")
    .toLowerCase();
  const challengesLower = params.selectedChallenges.join(" | ").toLowerCase();

  const wantsMargin =
    goalsLower.includes("margin") ||
    goalsLower.includes("profit") ||
    goalsLower.includes("reduce discounting");
  const wantsAggressiveGrowthOrDiscounts =
    goalsLower.includes("scale revenue") ||
    goalsLower.includes("volume") ||
    goalsLower.includes("discount") && !goalsLower.includes("reduce discounting") ||
    goalsLower.includes("cheap") ||
    goalsLower.includes("market share");

  // Conflict 1: Scaling revenue when business is currently losing money
  if (
    wantsAggressiveGrowthOrDiscounts &&
    params.finance.netOperatingSurplus !== null &&
    params.finance.netOperatingSurplus < 0
  ) {
    conflicts.push({
      id: "scale-while-unprofitable",
      conflictingGoals: [
        "Scale revenue / volume",
        "Current negative operating surplus",
      ],
      explanation:
        "Pushing higher sales volume before fixing negative margins or heavy fixed overhead can accelerate monthly losses.",
      resolutionStrategy:
        "Sequence actions: first eliminate negative unit/operating leaks and discount erosion, then scale only profitable offerings.",
      supportingEvidence: [
        `Current monthly operating surplus: ${formatINR(params.finance.netOperatingSurplus)} (${formatPercent(params.finance.netOperatingMarginPct)})`,
      ],
    });
  }

  // Conflict 2: Margin expansion goal alongside discount-led growth or heavy discounting challenge
  if (
    wantsMargin &&
    (goalsLower.includes("lower price") ||
      goalsLower.includes("more discount") ||
      (challengesLower.includes("heavy discounting") &&
        goalsLower.includes("scale revenue")))
  ) {
    conflicts.push({
      id: "margin-vs-discount-volume",
      conflictingGoals: [
        "Improve net profit margin",
        "Discount-driven volume expansion",
      ],
      explanation:
        "Cutting prices or expanding discounts directly reduces contribution margin per unit, requiring significantly higher sales volume just to earn the same ₹ profit.",
      resolutionStrategy:
        "Use Profit Intelligence AI to test exact break-even volume needed before offering any price cut, and replace flat discounts with value bundles.",
      supportingEvidence: [
        ...(params.finance.grossMarginPct !== null
          ? [`Current gross margin: ${formatPercent(params.finance.grossMarginPct)}`]
          : []),
        "Selected challenge/goal signals tension between discounting and margin protection.",
      ],
    });
  }

  // Conflict 3: Accelerate inventory turnover while also holding thin cash or expanding product lines
  if (
    goalsLower.includes("inventory turnover") &&
    goalsLower.includes("expand")
  ) {
    conflicts.push({
      id: "turnover-vs-expansion",
      conflictingGoals: [
        "Accelerate inventory turnover",
        "Expand new stock / offerings",
      ],
      explanation:
        "Buying new product lines before clearing slow-moving stock locks up twice as much working capital.",
      resolutionStrategy:
        "Release cash from existing slow-moving inventory first, then reinvest proceeds into top-turning SKUs.",
      supportingEvidence: [
        ...(params.finance.inventoryValue !== null
          ? [`Inventory currently held: ${formatINR(params.finance.inventoryValue)}`]
          : ["Selected goals include both inventory speed and expansion."]),
      ],
    });
  }

  return conflicts;
}

export function generateGroundedRecommendations(params: {
  finance: FinancialIntelligenceSnapshot;
  category: BusinessCategoryProfile;
  risks: RiskAssessmentResult;
  selectedGoals: string[];
  customGoals: string;
  selectedChallenges: string[];
}): RecommendationEngineOutput {
  const { finance, category, risks } = params;
  const plays = CATEGORY_SPECIFIC_PLAYS[category.id];
  const recommendations: GroundedRecommendation[] = [];

  const goalConflicts = detectGoalConflicts({
    selectedGoals: params.selectedGoals,
    customGoals: params.customGoals,
    selectedChallenges: params.selectedChallenges,
    finance,
  });

  const hasNegativeProfit = risks.findings.some(
    (f) => f.domain === "negative_operating_profit"
  );
  const hasLowProfit = risks.findings.some(
    (f) => f.domain === "low_profitability"
  );
  const hasInventoryRisk = risks.findings.some(
    (f) => f.domain === "inventory_capital_risk"
  );
  const hasCashRisk = risks.findings.some(
    (f) => f.domain === "cash_flow_risk"
  );
  const hasExpenseConcentration = risks.findings.some(
    (f) => f.domain === "expense_concentration"
  );
  const hasMissingCore = risks.findings.some(
    (f) => f.id === "missing-core-financials"
  );

  // 1. Missing inputs priority
  if (hasMissingCore) {
    recommendations.push({
      id: "rec-complete-financial-inputs",
      priority: "critical",
      title: "Complete missing monthly sales & expense estimates first",
      plainSummary: `Your diagnostic is currently missing ${risks.missingFields.slice(0, 3).join(", ")}. Adding rough ₹ estimates prevents blind spots in profit calculation.`,
      firstConcreteStep:
        "Pull last month's UPI/bank summary and fill in Revenue, Stock/Material Cost, Shop Bills, and Staff Salaries.",
      categoryContext: category.indianOperatingContext,
      layer: "knowledge_based_grounded",
      supportingEvidence: risks.missingFields.map((m) => `Missing input: ${m}`),
      assumptions: [
        "Even +/- 10% rough monthly estimates yield much safer operational decisions than omitted expense lines.",
      ],
      limitations: [
        "Cannot compute accurate net operating surplus or cost shares until missing core fields are entered.",
      ],
    });
  }

  // 2. Negative operating profit or low profitability -> category-tailored margin play
  if (hasNegativeProfit || hasLowProfit) {
    recommendations.push({
      id: "rec-category-margin-recovery",
      priority: hasNegativeProfit ? "critical" : "high",
      title: plays.marginPlay.title,
      plainSummary: plays.marginPlay.summary,
      firstConcreteStep: plays.marginPlay.step,
      categoryContext: `Tailored for ${category.displayName}: ${category.indianOperatingContext}`,
      layer: "knowledge_based_grounded",
      supportingEvidence: [
        ...(finance.monthlyRevenue !== null
          ? [`Monthly revenue: ${formatINR(finance.monthlyRevenue)}`]
          : []),
        ...(finance.netOperatingSurplus !== null
          ? [
              `Operating surplus: ${formatINR(finance.netOperatingSurplus)} (${formatPercent(finance.netOperatingMarginPct)})`,
            ]
          : []),
        ...(finance.grossMarginPct !== null
          ? [`Gross margin: ${formatPercent(finance.grossMarginPct)}`]
          : []),
      ],
      assumptions: [
        "Margin improvement on core offerings can be executed without proportional drop in customer retention.",
      ],
      limitations: [
        "Aggregate monthly inputs do not show which individual SKU or service has the lowest margin; test top SKUs in Profit Intelligence AI.",
      ],
    });
  }

  // 3. Expense concentration -> category-tailored cost discipline
  if (hasExpenseConcentration || hasNegativeProfit) {
    recommendations.push({
      id: "rec-category-cost-control",
      priority: hasNegativeProfit ? "critical" : "high",
      title: plays.costPlay.title,
      plainSummary: plays.costPlay.summary,
      firstConcreteStep: plays.costPlay.step,
      categoryContext: `Cost focus for ${category.displayName}: ${category.domainFocusAreas.join(" • ")}`,
      layer: "knowledge_based_grounded",
      supportingEvidence: [
        ...(finance.cogsRatioPct !== null
          ? [`COGS / Direct cost share of revenue: ${formatPercent(finance.cogsRatioPct)}`]
          : []),
        ...(finance.opexRatioPct !== null
          ? [`Operating overhead share of revenue: ${formatPercent(finance.opexRatioPct)}`]
          : []),
        ...(finance.payrollRatioPct !== null
          ? [`Employee payroll share of revenue: ${formatPercent(finance.payrollRatioPct)}`]
          : []),
      ],
      assumptions: [
        "Entered cost buckets reflect recurring monthly cash outflows.",
      ],
      limitations: [
        "Line-by-line expense bills (rent vs. electricity vs. aggregator fees) are grouped inside Operating Expenses.",
      ],
    });
  }

  // 4. Inventory risk
  if (hasInventoryRisk) {
    recommendations.push({
      id: "rec-inventory-capital-release",
      priority: "high",
      title:
        category.inventoryRelevance === "perishable"
          ? "Cut perishable / slow stock exposure to stop daily wastage"
          : "Release cash locked in slow-moving inventory",
      plainSummary:
        category.inventoryRelevance === "perishable"
          ? `Holding ${formatINR(finance.inventoryValue)} of stock in a perishable business increases expiry/spoilage losses.`
          : `With ${formatINR(finance.inventoryValue)} held in inventory${
              finance.inventoryToMonthlyCogsMonths !== null
                ? ` (${finance.inventoryToMonthlyCogsMonths.toFixed(1)} months of cost cover)`
                : ""
            }, freeing 20–30% of slow stock directly strengthens cash liquidity.`,
      firstConcreteStep:
        "Separate top-20 fast-moving items from aged stock and pause reorders on any item with >60 days cover.",
      categoryContext: category.indianOperatingContext,
      layer: "knowledge_based_grounded",
      supportingEvidence: [
        `Inventory value: ${formatINR(finance.inventoryValue)}`,
        ...(finance.inventoryToMonthlyCogsMonths !== null
          ? [`Stock-to-COGS cover: ${finance.inventoryToMonthlyCogsMonths.toFixed(1)} months`]
          : []),
        ...(finance.slowMovingInventoryPct !== null
          ? [`Slow-moving stock: ${formatPercent(finance.slowMovingInventoryPct)}`]
          : []),
        ...(finance.inventoryTurnoverDays !== null
          ? [`Reported turnover: ${formatNumber(finance.inventoryTurnoverDays)} days`]
          : []),
      ],
      assumptions: [
        "Aged inventory can be cleared via targeted bundles or supplier returns rather than total write-off.",
      ],
      limitations: [
        "Does not account for intentional festive stock buildup right before peak season.",
      ],
    });
  }

  // 5. Cash flow risk (when sufficient cash data was entered)
  if (hasCashRisk) {
    const cf = finance.cashFlow;
    const cashTitleByCategory: Record<SMBCategoryId, string> = {
      retail_clothing: "Protect shop cash liquidity & pause fresh stock buying until cash cushion recovers",
      salon_beauty: "Protect salon cash liquidity before rent/payroll & boost midweek prepaid packages",
      restaurant_bakery: "Protect kitchen cash liquidity & ring-fence daily UPI sales before supplier payouts",
      grocery_store: "Protect kirana cash liquidity & tighten neighborhood khata credit recovery",
      wholesaler: "Protect wholesale cash liquidity & enforce B2B retailer credit recovery deadlines",
      small_manufacturer: "Protect workshop cash liquidity & collect 30–40% advances on custom batches",
      service_business: "Protect agency cash liquidity with 50% upfront milestone billing",
      other_smb: "Protect monthly cash liquidity & tighten credit recovery",
    };

    recommendations.push({
      id: "rec-cash-flow-protection",
      priority:
        cf.netCashSurplusAfterEmi !== null && cf.netCashSurplusAfterEmi < 0
          ? "critical"
          : "high",
      title: cashTitleByCategory[category.id],
      plainSummary:
        cf.receivableDays !== null && cf.receivableDays >= 45
          ? `For ${category.displayName}, customer credit cycles averaging ${formatNumber(cf.receivableDays)} days delay cash inflow while rent, salaries, and EMIs fall due on fixed dates.`
          : `For ${category.displayName}, maintain at least 1.5–2 months of core operating bills in liquid reserve before making new commitments.`,
      firstConcreteStep:
        cf.receivableDays !== null && cf.receivableDays >= 45
          ? "Send structured payment reminders 5 days before invoice due dates and require partial advance on new credit orders."
          : "Ring-fence daily UPI collections into a separate reserve account before discretionary vendor spends.",
      categoryContext: category.indianOperatingContext,
      layer: "knowledge_based_grounded",
      supportingEvidence: [
        ...(cf.cashOnHand !== null
          ? [`Cash / bank reserve: ${formatINR(cf.cashOnHand)}`]
          : []),
        ...(cf.monthlyLoanEmi !== null
          ? [`Monthly EMI / loan payment: ${formatINR(cf.monthlyLoanEmi)}`]
          : []),
        ...(cf.netCashSurplusAfterEmi !== null
          ? [`Net monthly cash after EMI: ${formatINR(cf.netCashSurplusAfterEmi)}`]
          : []),
        ...(cf.receivableDays !== null
          ? [`Receivable period: ${formatNumber(cf.receivableDays)} days`]
          : []),
      ],
      assumptions: [
        "EMI schedule is fixed monthly and receivable days apply across credit customers.",
      ],
      limitations: [
        "Supplier payable credit days and quarterly GST payouts are not yet modeled.",
      ],
    });
  }

  // 6. Growth / Sustainable compounding play (always included if core data exists and business isn't severely missing data)
  if (finance.monthlyRevenue !== null && finance.monthlyRevenue > 0) {
    recommendations.push({
      id: "rec-category-sustainable-growth",
      priority: hasNegativeProfit ? "medium" : "high",
      title: plays.growthPlay.title,
      plainSummary: plays.growthPlay.summary,
      firstConcreteStep: plays.growthPlay.step,
      categoryContext: `Growth lever for ${category.displayName}`,
      layer: "knowledge_based_grounded",
      supportingEvidence: [
        `Active category: ${category.displayName}`,
        ...(finance.monthlyRevenue !== null
          ? [`Current monthly sales base: ${formatINR(finance.monthlyRevenue)}`]
          : []),
      ],
      assumptions: [
        "Focuses on low-cost repeat customer retention rather than expensive paid acquisition.",
      ],
      limitations: [
        "Does not forecast exact revenue lift without historical campaign conversion data.",
      ],
    });
  }

  // Sort by priority: critical -> high -> medium
  const priorityOrder: Record<RecommendationPriority, number> = {
    critical: 0,
    high: 1,
    medium: 2,
  };
  recommendations.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  // Build grounded 3-horizon action plan from top recommendations
  const actionPlan: ActionPlanStep[] = [];
  const top1 = recommendations[0];
  const top2 = recommendations[1];
  const top3 = recommendations[2];

  if (top1) {
    actionPlan.push({
      horizon: "Week 1–2 (Immediate)",
      actionTitle: top1.title,
      plainDetail: top1.firstConcreteStep,
      linkedEvidence: top1.supportingEvidence[0] ?? "Based on entered profile",
    });
  }
  if (top2) {
    actionPlan.push({
      horizon: "Days 15–45 (Stabilize)",
      actionTitle: top2.title,
      plainDetail: top2.firstConcreteStep,
      linkedEvidence: top2.supportingEvidence[0] ?? "Based on entered profile",
    });
  }
  if (top3) {
    actionPlan.push({
      horizon: "Days 46–90 (Grow)",
      actionTitle: top3.title,
      plainDetail: top3.firstConcreteStep,
      linkedEvidence: top3.supportingEvidence[0] ?? "Based on entered profile",
    });
  }

  return {
    layer: "knowledge_based_grounded",
    mlRankingStatus: "pending_trained_model",
    goalConflicts,
    recommendations,
    actionPlan,
  };
}
