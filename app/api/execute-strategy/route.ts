import { NextRequest, NextResponse } from "next/server";
import { createExecutionJob } from "@/lib/execution/jobs";
import { assertExecutorReady, processExecutionJob } from "@/lib/execution/executor";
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

  try {
    await assertExecutorReady();
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }

  const job = await createExecutionJob(body.strategyConfig);

  void processExecutionJob(job.id, body.strategyConfig).catch((error) => {
    console.error(`Execution job ${job.id} failed`, error);
  });

  return NextResponse.json({ job }, { status: 202 });
}
