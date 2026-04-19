import type { StrategyConfig } from "@/types/strategy";

/**
 * Hardcoded strategy templates for MVP.
 * At minimum YIELD_STABLE must work end-to-end per CLAUDE.md.
 *
 * allocationParams: percentage splits (must sum to 100 per strategy).
 * targetAPY: in basis points (500 = 5.00%).
 */
export const STRATEGY_TEMPLATES: StrategyConfig[] = [
  {
    id: "yield-stable",
    name: "Stable Yield",
    description:
      "Lend stablecoins across Aave and Compound with automatic rebalancing to the highest yield. Low risk, consistent returns.",
    riskLevel: "conservative",
    targetAPY: 500, // 5.00%
    allocationParams: { aave: 60, compound: 40 },
    protocols: ["Aave", "Compound"],
    createdAt: 0, // set at runtime
  },
  {
    id: "rebalance-60-40",
    name: "60/40 Rebalance",
    description:
      "Maintain a 60/40 split between ETH and stablecoins. Auto-rebalances when drift exceeds 5%. Moderate volatility exposure.",
    riskLevel: "moderate",
    targetAPY: 800, // 8.00%
    allocationParams: { eth: 60, usdc: 40 },
    protocols: ["Uniswap", "Aave"],
    createdAt: 0,
  },
  {
    id: "arb-dex",
    name: "DEX Arbitrage",
    description:
      "Capture price discrepancies between Uniswap and Curve within single blocks. Higher return potential with elevated execution risk.",
    riskLevel: "aggressive",
    targetAPY: 1500, // 15.00%
    allocationParams: { uniswap: 50, curve: 50 },
    protocols: ["Uniswap", "Curve"],
    createdAt: 0,
  },
];

export function getTemplateById(id: string): StrategyConfig | undefined {
  return STRATEGY_TEMPLATES.find((t) => t.id === id);
}
