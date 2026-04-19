import type { RiskLevel } from "./strategy";

export type RiskAssessment = {
  /** 0–100 risk score */
  score: number;
  level: RiskLevel;
  factors: string[];
  recommendation: string;
};

export type ChainGPTGenerateRequest = {
  prompt: string;
};

export type ChainGPTRiskRequest = {
  strategyId: string;
  strategyName: string;
  riskLevel: RiskLevel;
  targetAPY: number;
  protocols: string[];
  allocationParams: Record<string, number>;
};

export type ChainGPTErrorResponse = {
  error: string;
  code: string;
};
