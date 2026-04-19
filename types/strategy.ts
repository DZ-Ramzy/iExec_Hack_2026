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
  executedAt: number;
  txHash: `0x${string}`;
  executor: `0x${string}`;
};

export type ExecutionJobStatus = "queued" | "running" | "settled" | "failed";

export type ExecutionJob = {
  id: string;
  strategyId: string;
  strategyName: string;
  status: ExecutionJobStatus;
  requestedAt: number;
  startedAt: number | null;
  executedAt: number | null;
  resultHash: `0x${string}` | null;
  reportedAPY: number | null;
  txHash: `0x${string}` | null;
  executor: `0x${string}` | null;
  error: string | null;
};

export type ExecutionState =
  | "idle"
  | "submitting"
  | "queued"
  | "settling"
  | "complete"
  | "error";
