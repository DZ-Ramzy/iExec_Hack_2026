import type { RiskAssessment, ChainGPTRiskRequest } from "@/types/chaingpt";
import type { RiskLevel } from "@/types/strategy";
import { ChainGPTAPIError } from "./generate";

const CHAINGPT_API_URL = "https://api.chaingpt.org/chat/completions";

const RISK_SYSTEM_PROMPT = `You are a DeFi risk assessment assistant.
When given a strategy configuration, respond with ONLY a valid JSON object — no markdown, no explanation.

The JSON must exactly match this schema:
{
  "score": number (integer 0-100, higher = more risky),
  "level": "conservative" | "moderate" | "aggressive",
  "factors": string[] (3-5 brief risk factor descriptions),
  "recommendation": string (one sentence of advice for the user)
}

Risk score guidance:
- conservative strategies: 10-30
- moderate strategies: 30-60
- aggressive strategies: 60-90

Respond with ONLY the JSON object, nothing else.`;

const CANNED_RISK: Record<RiskLevel, RiskAssessment> = {
  conservative: {
    score: 18,
    level: "conservative",
    factors: [
      "Lending protocols carry smart contract risk",
      "Stablecoin de-peg risk (low probability)",
      "Interest rate fluctuations may reduce yield",
    ],
    recommendation:
      "Suitable for capital preservation. Diversify across lending protocols to reduce single-protocol risk.",
  },
  moderate: {
    score: 45,
    level: "moderate",
    factors: [
      "ETH price volatility exposure",
      "Rebalancing costs erode returns in choppy markets",
      "Smart contract risk in DEX interactions",
      "Liquidation risk if collateral ratio degrades",
    ],
    recommendation:
      "Acceptable for medium-term yield. Monitor ETH/stablecoin ratio and set rebalancing thresholds conservatively.",
  },
  aggressive: {
    score: 72,
    level: "aggressive",
    factors: [
      "Arbitrage opportunities may disappear rapidly",
      "High gas costs in competitive MEV environments",
      "Multi-protocol exposure multiplies smart contract risk",
      "Block timing sensitivity — execution may fail under congestion",
      "PnL can be negative if price discrepancies close before execution",
    ],
    recommendation:
      "High risk / high reward. Only suitable for capital you can afford to lose. Ensure vault has sufficient buffer for gas costs.",
  },
};

export async function analyzeRisk(
  request: ChainGPTRiskRequest
): Promise<RiskAssessment> {
  // Dev mock
  if (process.env.CHAINGPT_MOCK === "true") {
    await new Promise<void>((r) => setTimeout(r, 600));
    return CANNED_RISK[request.riskLevel];
  }

  const apiKey = process.env.CHAINGPT_API_KEY;
  if (!apiKey) {
    throw new ChainGPTAPIError(
      "CHAINGPT_API_KEY is not set. Set CHAINGPT_MOCK=true for dev.",
      500,
      "MISSING_API_KEY"
    );
  }

  const userPrompt = `Assess the risk of this DeFi strategy:
Name: ${request.strategyName}
Risk Level: ${request.riskLevel}
Target APY: ${(request.targetAPY / 100).toFixed(2)}%
Protocols: ${request.protocols.join(", ")}
Allocation: ${JSON.stringify(request.allocationParams)}`;

  let response: Response;
  try {
    response = await fetch(CHAINGPT_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: RISK_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch (err) {
    throw new ChainGPTAPIError(
      `Network error: ${err instanceof Error ? err.message : String(err)}`,
      503,
      "NETWORK_ERROR"
    );
  }

  if (!response.ok) {
    let body = "";
    try { body = await response.text(); } catch { /* ignore */ }
    throw new ChainGPTAPIError(`ChainGPT API error ${response.status}: ${body.slice(0, 300)}`, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ChainGPTAPIError("ChainGPT returned non-JSON response", 502, "PARSE_ERROR");
  }

  const content = extractContent(data);
  return parseAndValidateRiskAssessment(content);
}

function extractContent(data: unknown): string {
  if (
    typeof data !== "object" ||
    data === null ||
    !("choices" in data) ||
    !Array.isArray((data as Record<string, unknown>).choices)
  ) {
    throw new ChainGPTAPIError(
      `Unexpected shape: ${JSON.stringify(data).slice(0, 200)}`,
      502,
      "UNEXPECTED_SHAPE"
    );
  }

  const choices = (data as { choices: unknown[] }).choices;
  if (choices.length === 0) {
    throw new ChainGPTAPIError("Empty choices array", 502, "EMPTY_CHOICES");
  }

  const first = choices[0] as Record<string, unknown>;
  const message = first["message"] as Record<string, unknown> | undefined;
  const content = message?.["content"];

  if (typeof content !== "string" || content.trim() === "") {
    throw new ChainGPTAPIError(
      `Empty content. Raw: ${JSON.stringify(first).slice(0, 200)}`,
      502,
      "EMPTY_CONTENT"
    );
  }

  return content.trim();
}

function parseAndValidateRiskAssessment(content: string): RiskAssessment {
  const cleaned = content.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new ChainGPTAPIError(
      `Not valid JSON. Content: ${content.slice(0, 300)}`,
      502,
      "INVALID_JSON"
    );
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new ChainGPTAPIError("Risk assessment is not an object", 502, "INVALID_SHAPE");
  }

  const r = parsed as Record<string, unknown>;

  if (typeof r["score"] !== "number" || r["score"] < 0 || r["score"] > 100) {
    throw new ChainGPTAPIError("Invalid score: must be 0-100", 502, "INVALID_FIELD");
  }

  const validLevels: RiskLevel[] = ["conservative", "moderate", "aggressive"];
  if (!validLevels.includes(r["level"] as RiskLevel)) {
    throw new ChainGPTAPIError(`Invalid level: ${r["level"]}`, 502, "INVALID_FIELD");
  }

  if (!Array.isArray(r["factors"]) || r["factors"].length === 0) {
    throw new ChainGPTAPIError("Invalid factors: must be non-empty array", 502, "INVALID_FIELD");
  }

  if (typeof r["recommendation"] !== "string") {
    throw new ChainGPTAPIError("Missing recommendation", 502, "INVALID_FIELD");
  }

  return {
    score: Math.round(r["score"] as number),
    level: r["level"] as RiskLevel,
    factors: r["factors"] as string[],
    recommendation: r["recommendation"] as string,
  };
}
