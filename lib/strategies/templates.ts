import type { StrategyConfig } from "@/types/strategy";

/**
 * Public strategy mandates used by the live testnet app.
 * These describe the desired allocation profile for executor review.
 */
export const STRATEGY_TEMPLATES: StrategyConfig[] = [
  {
    id: "stable-lending-mandate",
    name: "Stable Lending Mandate",
    description:
      "A conservative lending mandate centered on stablecoin deployment across large lending venues.",
    riskLevel: "conservative",
    targetAPY: 500,
    allocationParams: { aave: 60, compound: 40 },
    protocols: ["Aave", "Compound"],
    createdAt: 0,
  },
  {
    id: "balanced-eth-mandate",
    name: "Balanced ETH Mandate",
    description:
      "A moderate mandate that keeps exposure split between ETH and stable assets with periodic rebalancing.",
    riskLevel: "moderate",
    targetAPY: 800,
    allocationParams: { eth: 60, usdc: 40 },
    protocols: ["Uniswap", "Aave"],
    createdAt: 0,
  },
  {
    id: "dex-spread-mandate",
    name: "DEX Spread Mandate",
    description:
      "An aggressive mandate aimed at short-lived spread capture across major DEX venues.",
    riskLevel: "aggressive",
    targetAPY: 1500,
    allocationParams: { uniswap: 50, curve: 50 },
    protocols: ["Uniswap", "Curve"],
    createdAt: 0,
  },
];

export function getTemplateById(id: string): StrategyConfig | undefined {
  return STRATEGY_TEMPLATES.find((t) => t.id === id);
}
