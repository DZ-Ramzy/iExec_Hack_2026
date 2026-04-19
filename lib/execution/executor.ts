import {
  createPublicClient,
  createWalletClient,
  http,
  keccak256,
  parseAbi,
  toHex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import type { StrategyConfig } from "@/types/strategy";
import { appChain } from "@/lib/wagmi/chain";
import { VAULT_ABI } from "@/lib/contracts/abis";
import { updateExecutionJob } from "./jobs";

const vaultAbi = parseAbi(VAULT_ABI);

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getVaultAddress(): `0x${string}` {
  const address = requireEnv("NEXT_PUBLIC_VAULT_ADDRESS");
  if (!address.startsWith("0x") || address.length !== 42) {
    throw new Error("NEXT_PUBLIC_VAULT_ADDRESS must be a valid EVM address");
  }
  return address as `0x${string}`;
}

function getExecutorAccount() {
  const privateKey = requireEnv("EXECUTOR_PRIVATE_KEY");
  if (!privateKey.startsWith("0x")) {
    throw new Error("EXECUTOR_PRIVATE_KEY must be a 0x-prefixed hex string");
  }
  return privateKeyToAccount(privateKey as `0x${string}`);
}

export async function assertExecutorReady(): Promise<void> {
  getVaultAddress();
  getExecutorAccount();
}

export async function processExecutionJob(
  jobId: string,
  strategyConfig: StrategyConfig
): Promise<void> {
  await updateExecutionJob(jobId, (job) => ({
    ...job,
    status: "running",
    startedAt: Math.floor(Date.now() / 1000),
    error: null,
  }));

  try {
    const account = getExecutorAccount();
    const vaultAddress = getVaultAddress();
    const rpcUrl = appChain.rpcUrls.default.http[0];
    const publicClient = createPublicClient({
      chain: appChain,
      transport: http(rpcUrl),
    });
    const walletClient = createWalletClient({
      account,
      chain: appChain,
      transport: http(rpcUrl),
    });

    const seed = JSON.stringify({
      jobId,
      strategyId: strategyConfig.id,
      targetAPY: strategyConfig.targetAPY,
      allocationParams: strategyConfig.allocationParams,
      protocols: strategyConfig.protocols,
      createdAt: strategyConfig.createdAt,
    });
    const resultHash = keccak256(toHex(seed));
    const reportedAPY = strategyConfig.targetAPY;

    const txHash = await walletClient.writeContract({
      address: vaultAddress,
      abi: vaultAbi,
      functionName: "settle",
      args: [resultHash, BigInt(reportedAPY)],
      account,
      chain: appChain,
    });

    await publicClient.waitForTransactionReceipt({ hash: txHash });

    await updateExecutionJob(jobId, (job) => ({
      ...job,
      status: "settled",
      executedAt: Math.floor(Date.now() / 1000),
      resultHash,
      reportedAPY,
      txHash,
      executor: account.address,
      error: null,
    }));
  } catch (error) {
    await updateExecutionJob(jobId, (job) => ({
      ...job,
      status: "failed",
      error: error instanceof Error ? error.message : String(error),
    }));
    throw error;
  }
}
