import { NextRequest, NextResponse } from "next/server";
import { createNOXClient } from "@/lib/nox/client";
import type { StrategyConfig } from "@/types/strategy";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: { strategyConfig: StrategyConfig };
  try {
    body = (await request.json()) as { strategyConfig: StrategyConfig };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.strategyConfig || typeof body.strategyConfig !== "object") {
    return NextResponse.json({ error: "strategyConfig is required" }, { status: 400 });
  }

  const client = createNOXClient();

  // Encrypt config (simulates TEE input preparation)
  const encryptedConfig = await client.encryptConfig(body.strategyConfig);

  // Execute in confidential environment (2s mock delay)
  const result = await client.execute(encryptedConfig);

  // Verify the execution result signature — fail loudly if invalid
  const verified = await client.verifyResult(result);
  if (!verified) {
    // This should never happen with the mock, but defensive
    throw new Error(
      `NOX execution result verification failed for strategy ${body.strategyConfig.id}. ` +
      "Result signature is invalid. Do not settle this result on-chain."
    );
  }

  return NextResponse.json(result);
}
