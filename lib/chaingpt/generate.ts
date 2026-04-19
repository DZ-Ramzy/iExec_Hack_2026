import type { StrategyConfig, RiskLevel } from "@/types/strategy";

const CHAINGPT_API_URL = "https://api.chaingpt.org/chat/completions";

const STRATEGY_SYSTEM_PROMPT = `You are a DeFi strategy configuration assistant.
When given a user's investment goal, respond with ONLY a valid JSON object — no markdown, no explanation, no code fences.

The JSON must exactly match this schema:
{
  "id": string (lowercase-hyphenated unique identifier, e.g. "yield-stable-custom"),
  "name": string (short display name, max 30 chars),
  "description": string (one sentence describing the strategy),
  "riskLevel": "conservative" | "moderate" | "aggressive",
  "targetAPY": number (integer, basis points, e.g. 500 = 5.00%),
  "allocationParams": object (string keys, number values summing to 100),
  "protocols": string[] (DeFi protocol names used, e.g. ["Aave", "Compound"]),
  "createdAt": 0
}

Rules:
- targetAPY: conservative = 300-700 bps, moderate = 700-1500 bps, aggressive = 1500-3000 bps
- allocationParams values must sum to exactly 100
- protocols must be real DeFi protocols
- id must be unique and follow lowercase-hyphen format
- Respond with ONLY the JSON object, nothing else.`;

export class ChainGPTAPIError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(message: string, statusCode: number, code = "CHAINGPT_ERROR") {
    super(message);
    this.name = "ChainGPTAPIError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

const CANNED_STRATEGY: StrategyConfig = {
  id: "yield-stable-custom",
  name: "Custom Stable Yield",
  description: "Auto-compounding stablecoin lending across top lending protocols.",
  riskLevel: "conservative",
  targetAPY: 520,
  allocationParams: { aave: 55, compound: 45 },
  protocols: ["Aave", "Compound"],
  createdAt: 0,
};

export async function generateStrategyConfig(
  prompt: string
): Promise<StrategyConfig> {
  // Dev mock: avoids burning API credits
  if (process.env.CHAINGPT_MOCK === "true") {
    await new Promise<void>((r) => setTimeout(r, 800));
    return { ...CANNED_STRATEGY, createdAt: Math.floor(Date.now() / 1000) };
  }

  const apiKey = process.env.CHAINGPT_API_KEY;
  if (!apiKey) {
    throw new ChainGPTAPIError(
      "CHAINGPT_API_KEY is not set. Add it to .env.local or set CHAINGPT_MOCK=true for dev.",
      500,
      "MISSING_API_KEY"
    );
  }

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
          { role: "system", content: STRATEGY_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
    });
  } catch (err) {
    throw new ChainGPTAPIError(
      `Network error calling ChainGPT: ${err instanceof Error ? err.message : String(err)}`,
      503,
      "NETWORK_ERROR"
    );
  }

  if (!response.ok) {
    let body = "";
    try { body = await response.text(); } catch { /* ignore */ }
    throw new ChainGPTAPIError(
      `ChainGPT API error ${response.status}: ${body.slice(0, 300)}`,
      response.status
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ChainGPTAPIError("ChainGPT returned non-JSON response", 502, "PARSE_ERROR");
  }

  const content = extractContent(data);
  return parseAndValidateStrategyConfig(content);
}

function extractContent(data: unknown): string {
  if (
    typeof data !== "object" ||
    data === null ||
    !("choices" in data) ||
    !Array.isArray((data as Record<string, unknown>).choices)
  ) {
    throw new ChainGPTAPIError(
      `Unexpected ChainGPT response shape: ${JSON.stringify(data).slice(0, 200)}`,
      502,
      "UNEXPECTED_SHAPE"
    );
  }

  const choices = (data as { choices: unknown[] }).choices;
  if (choices.length === 0) {
    throw new ChainGPTAPIError("ChainGPT returned empty choices", 502, "EMPTY_CHOICES");
  }

  const first = choices[0] as Record<string, unknown>;
  const message = first["message"] as Record<string, unknown> | undefined;
  const content = message?.["content"];

  if (typeof content !== "string" || content.trim() === "") {
    throw new ChainGPTAPIError(
      `ChainGPT returned empty content. Raw: ${JSON.stringify(first).slice(0, 200)}`,
      502,
      "EMPTY_CONTENT"
    );
  }

  return content.trim();
}

function parseAndValidateStrategyConfig(content: string): StrategyConfig {
  // Strip markdown code fences if ChainGPT added them
  const cleaned = content.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new ChainGPTAPIError(
      `ChainGPT response is not valid JSON. Raw content: ${content.slice(0, 300)}`,
      502,
      "INVALID_JSON"
    );
  }

  return validateStrategyConfig(parsed);
}

function validateStrategyConfig(raw: unknown): StrategyConfig {
  if (typeof raw !== "object" || raw === null) {
    throw new ChainGPTAPIError("Strategy config is not an object", 502, "INVALID_SHAPE");
  }

  const r = raw as Record<string, unknown>;

  if (typeof r["id"] !== "string" || r["id"].trim() === "") {
    throw new ChainGPTAPIError("Strategy config missing valid 'id'", 502, "MISSING_FIELD");
  }
  if (typeof r["name"] !== "string" || r["name"].trim() === "") {
    throw new ChainGPTAPIError("Strategy config missing valid 'name'", 502, "MISSING_FIELD");
  }
  if (typeof r["description"] !== "string") {
    throw new ChainGPTAPIError("Strategy config missing 'description'", 502, "MISSING_FIELD");
  }

  const validRiskLevels: RiskLevel[] = ["conservative", "moderate", "aggressive"];
  if (!validRiskLevels.includes(r["riskLevel"] as RiskLevel)) {
    throw new ChainGPTAPIError(
      `Invalid riskLevel: ${r["riskLevel"]}. Must be conservative|moderate|aggressive`,
      502,
      "INVALID_FIELD"
    );
  }

  if (typeof r["targetAPY"] !== "number" || r["targetAPY"] <= 0) {
    throw new ChainGPTAPIError("Invalid targetAPY: must be a positive number (basis points)", 502, "INVALID_FIELD");
  }
  if (typeof r["allocationParams"] !== "object" || r["allocationParams"] === null || Array.isArray(r["allocationParams"])) {
    throw new ChainGPTAPIError("Invalid allocationParams: must be a non-null object", 502, "INVALID_FIELD");
  }
  if (!Array.isArray(r["protocols"]) || r["protocols"].length === 0) {
    throw new ChainGPTAPIError("Invalid protocols: must be a non-empty array", 502, "INVALID_FIELD");
  }

  return {
    id: r["id"] as string,
    name: r["name"] as string,
    description: r["description"] as string,
    riskLevel: r["riskLevel"] as RiskLevel,
    targetAPY: Math.round(r["targetAPY"] as number),
    allocationParams: r["allocationParams"] as Record<string, number>,
    protocols: r["protocols"] as string[],
    createdAt: typeof r["createdAt"] === "number" ? r["createdAt"] : 0,
  };
}
