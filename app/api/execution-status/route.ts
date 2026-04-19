import { NextRequest, NextResponse } from "next/server";
import { getExecutionJob } from "@/lib/execution/jobs";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const jobId = request.nextUrl.searchParams.get("id");
  if (!jobId) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const job = await getExecutionJob(jobId);
  if (!job) {
    return NextResponse.json({ error: "Execution job not found" }, { status: 404 });
  }

  return NextResponse.json({ job });
}
