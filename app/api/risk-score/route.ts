import { NextRequest, NextResponse } from "next/server";
import { analyzeRisk } from "@/lib/chaingpt/risk";
import { ChainGPTAPIError } from "@/lib/chaingpt/generate";
import type { ChainGPTRiskRequest } from "@/types/chaingpt";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: ChainGPTRiskRequest;
  try {
    body = (await request.json()) as ChainGPTRiskRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const required: (keyof ChainGPTRiskRequest)[] = [
    "strategyId",
    "strategyName",
    "riskLevel",
    "targetAPY",
    "protocols",
    "allocationParams",
  ];
  for (const field of required) {
    if (body[field] === undefined || body[field] === null) {
      return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
    }
  }

  try {
    const assessment = await analyzeRisk(body);
    return NextResponse.json(assessment);
  } catch (err) {
    if (err instanceof ChainGPTAPIError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500 }
      );
    }
    throw err;
  }
}
