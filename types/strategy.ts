export type RiskLevel = "conservative" | "moderate" | "aggressive";

export type StrategyConfig = {
  id: string;
  name: string;
  description: string;
  riskLevel: RiskLevel;
  /** Target APY in basis points (500 = 5%) */
  targetAPY: number;
  /** Protocol allocation percentages, e.g. { aave: 60, compound: 40 } */
  allocationParams: Record<string, number>;
  protocols: string[];
  createdAt: number;
};

export type ExecutionResult = {
  strategyId: string;
  resultHash: `0x${string}`;
  /** Reported APY in basis points */
  reportedAPY: number;
  /** PnL in basis points — can be negative */
  pnlBps: number;
  executedAt: number;
  /** Signature from mock NOX executor — 130 hex chars + 0x prefix */
  mockSignature: `0x${string}`;
};

export type ExecutionState =
  | "idle"
  | "generating"
  | "enclave-running"
  | "settling"
  | "complete"
  | "error";
