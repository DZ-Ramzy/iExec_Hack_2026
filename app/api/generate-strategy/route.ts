import { NextRequest, NextResponse } from "next/server";
import { generateStrategyConfig, ChainGPTAPIError } from "@/lib/chaingpt/generate";
import type { ChainGPTGenerateRequest } from "@/types/chaingpt";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: ChainGPTGenerateRequest;
  try {
    body = (await request.json()) as ChainGPTGenerateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.prompt || typeof body.prompt !== "string" || body.prompt.trim() === "") {
    return NextResponse.json(
      { error: "prompt is required and must be a non-empty string" },
      { status: 400 }
    );
  }

  try {
    const config = await generateStrategyConfig(body.prompt.trim());
    return NextResponse.json(config);
  } catch (err) {
    if (err instanceof ChainGPTAPIError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500 }
      );
    }
    // Unexpected errors surface as 500 — fail loudly
    throw err;
  }
}
