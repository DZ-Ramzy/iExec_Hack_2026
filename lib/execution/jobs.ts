import fs from "fs/promises";
import path from "path";
import type { ExecutionJob, StrategyConfig } from "@/types/strategy";

const runtimeDir = path.join(process.cwd(), ".runtime");
const jobsPath = path.join(runtimeDir, "execution-jobs.json");

type JobStore = Record<string, ExecutionJob>;

let writeChain: Promise<unknown> = Promise.resolve();

async function ensureRuntimeDir(): Promise<void> {
  await fs.mkdir(runtimeDir, { recursive: true });
}

async function readStore(): Promise<JobStore> {
  try {
    const raw = await fs.readFile(jobsPath, "utf8");
    return JSON.parse(raw) as JobStore;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

async function writeStore(store: JobStore): Promise<void> {
  await ensureRuntimeDir();
  await fs.writeFile(jobsPath, JSON.stringify(store, null, 2));
}

function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeChain.then(task, task);
  writeChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export async function createExecutionJob(
  strategy: StrategyConfig
): Promise<ExecutionJob> {
  return withWriteLock(async () => {
    const store = await readStore();
    const job: ExecutionJob = {
      id: crypto.randomUUID(),
      strategyId: strategy.id,
      strategyName: strategy.name,
      status: "queued",
      requestedAt: Math.floor(Date.now() / 1000),
      startedAt: null,
      executedAt: null,
      resultHash: null,
      reportedAPY: null,
      txHash: null,
      executor: null,
      error: null,
    };
    store[job.id] = job;
    await writeStore(store);
    return job;
  });
}

export async function getExecutionJob(id: string): Promise<ExecutionJob | null> {
  const store = await readStore();
  return store[id] ?? null;
}

export async function updateExecutionJob(
  id: string,
  mutate: (job: ExecutionJob) => ExecutionJob
): Promise<ExecutionJob> {
  return withWriteLock(async () => {
    const store = await readStore();
    const existing = store[id];
    if (!existing) {
      throw new Error(`Execution job not found: ${id}`);
    }
    const next = mutate(existing);
    store[id] = next;
    await writeStore(store);
    return next;
  });
}
