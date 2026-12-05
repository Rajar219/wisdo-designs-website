import type { CommercialTierId } from "./entitlements";

export type AIToolStatus = "interactive_preview" | "coming_soon" | "live";

export type AIIntelligenceMode =
  | "preview_engine_pending"
  | "deterministic_plus_ml_preview"
  | "live_ai";

export type AIToolIconKey = "stethoscope" | "trending-up" | "radar" | "layers";

export interface AIToolDefinition {
  id: string;
  slug: string;
  route: string;
  appRoute: string;
  name: string;
  shortName: string;
  tagline: string;
  category: string;
  status: AIToolStatus;
  statusLabel: string;
  intelligenceMode: AIIntelligenceMode;
  engineId: string;
  description: string;
  valueProposition: string;
  capabilities: string[];
  inputsSummary: string[];
  outputsSummary: string[];
  minimumTier: CommercialTierId;
  plannedCreditCost: number;
  iconKey: AIToolIconKey;
  featured: boolean;
  order: number;
}

/**
 * Scalable product registry for WISDO AI Tools.
 * Adding a new AI product only requires registering a definition here
 * and creating its dedicated route under /app/ai-tools/<slug>.
 */
export const AI_TOOLS_REGISTRY: AIToolDefinition[] = [
  {
    id: "business-doctor",
    slug: "business-doctor",
    route: "/ai-tools/business-doctor",
    appRoute: "/ai-tools/business-doctor/app",
    name: "Business Doctor AI",
    shortName: "Business Doctor",
    tagline: "Operational diagnosis, expense anomaly detection, and structured action plans.",
    category: "Operations & Financial Health",
    status: "interactive_preview",
    statusLabel: "Interactive Preview • Engine Pending",
    intelligenceMode: "preview_engine_pending",
    engineId: "wisdo-business-doctor-v1",
    description:
      "Designed to evaluate revenue, cost structure, payroll load, inventory velocity, and founder-reported challenges through a dedicated diagnostic intelligence engine.",
    valueProposition:
      "Preview the diagnostic workspace today using session-local inputs and deterministic baseline ratios while the private WISDO diagnostic ML engine completes validation.",
    capabilities: [
      "Business health intelligence & diagnostic framing",
      "Profitability & cost-structure ratio decomposition",
      "Expense anomaly flagging & payroll load analysis",
      "Inventory & operational risk identification",
      "Personalized growth recommendations & action plans",
    ],
    inputsSummary: [
      "Business category & monthly revenue",
      "Product/service costs, OpEx & payroll",
      "Inventory valuation & turnover",
      "Current challenges & growth goals",
    ],
    outputsSummary: [
      "Exact deterministic cost ratios (active)",
      "Structured 6-module diagnostic layout",
      "Explicitly labelled demo preview format",
    ],
    minimumTier: "free",
    plannedCreditCost: 2,
    iconKey: "stethoscope",
    featured: true,
    order: 1,
  },
  {
    id: "profit-intelligence",
    slug: "profit-intelligence",
    route: "/ai-tools/profit-intelligence",
    appRoute: "/ai-tools/profit-intelligence/app",
    name: "Profit Intelligence AI",
    shortName: "Profit Intelligence",
    tagline: "Deterministic unit economics, break-even precision, and pricing scenario simulation.",
    category: "Pricing & Margin Engineering",
    status: "interactive_preview",
    statusLabel: "Interactive Preview • Exact Math Active",
    intelligenceMode: "deterministic_plus_ml_preview",
    engineId: "wisdo-profit-intel-v1",
    description:
      "Combines verified deterministic financial math for margins, discount leakage, and break-even thresholds with a modular adapter for upcoming ML price-elasticity forecasting.",
    valueProposition:
      "Calculate exact contribution margins, break-even volumes, pricing sensitivity matrices, and multi-lever profit scenarios in real time with zero fabricated AI numbers.",
    capabilities: [
      "Unit economics & discount leakage quantification",
      "Exact break-even units, revenue & margin of safety",
      "Pricing & discount optimization sensitivity matrix",
      "Multi-lever profit improvement scenario simulator",
      "Modular adapter for future ML demand elasticity",
    ],
    inputsSummary: [
      "Unit COGS & fulfillment cost",
      "Selling price & average discount %",
      "Monthly operating expenses & sales volume",
      "Scenario adjustment levers",
    ],
    outputsSummary: [
      "Deterministic net profit & margin readouts",
      "Interactive break-even curve & safety margin",
      "Price sensitivity & scenario delta tables",
    ],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "trending-up",
    featured: true,
    order: 2,
  },
];

export function getAllAITools(): AIToolDefinition[] {
  return [...AI_TOOLS_REGISTRY].sort((a, b) => a.order - b.order);
}

export function getFeaturedAITools(): AIToolDefinition[] {
  return getAllAITools().filter((tool) => tool.featured);
}

export function getAIToolBySlug(slug: string): AIToolDefinition | undefined {
  return AI_TOOLS_REGISTRY.find((tool) => tool.slug === slug);
}
