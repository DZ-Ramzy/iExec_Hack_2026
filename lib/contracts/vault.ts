import {
  type Address,
  type PublicClient,
  type WalletClient,
  parseAbi,
  parseAbiItem,
} from "viem";
import { VAULT_ABI } from "./abis";
import { getTokenBalance } from "./token";
import type { VaultStats, UserPosition } from "@/types/vault";
import type { ExecutionResult } from "@/types/strategy";

const vaultAbi = parseAbi(VAULT_ABI);

export async function getVaultStats(
  publicClient: PublicClient,
  vaultAddress: Address
): Promise<VaultStats> {
  const [totalAssets, totalShares, currentAPY, lastSettleTimestamp] =
    await Promise.all([
      publicClient.readContract({
        address: vaultAddress,
        abi: vaultAbi,
        functionName: "totalAssets",
      }) as Promise<bigint>,
      publicClient.readContract({
        address: vaultAddress,
        abi: vaultAbi,
        functionName: "totalShares",
      }) as Promise<bigint>,
      publicClient.readContract({
        address: vaultAddress,
        abi: vaultAbi,
        functionName: "currentAPY",
      }) as Promise<bigint>,
      publicClient.readContract({
        address: vaultAddress,
        abi: vaultAbi,
        functionName: "lastSettleTimestamp",
      }) as Promise<bigint>,
    ]);

  return {
    totalAssets,
    totalShares,
    currentAPY: Number(currentAPY),
    lastSettleTimestamp: Number(lastSettleTimestamp),
  };
}

export async function getUserPosition(
  publicClient: PublicClient,
  shareTokenAddress: Address,
  userAddress: Address
): Promise<UserPosition> {
  const shares = await getTokenBalance(publicClient, shareTokenAddress, userAddress);

  return {
    shares,
    depositedAt: 0,
  };
}

export async function depositToVault(
  walletClient: WalletClient,
  publicClient: PublicClient,
  vaultAddress: Address,
  amount: bigint
): Promise<`0x${string}`> {
  const account = walletClient.account;
  if (!account) throw new Error("No account connected");

  const hash = await walletClient.writeContract({
    address: vaultAddress,
    abi: vaultAbi,
    functionName: "deposit",
    args: [amount],
    account,
    chain: walletClient.chain ?? null,
  });

  await publicClient.waitForTransactionReceipt({ hash });
  return hash;
}

export async function withdrawFromVault(
  walletClient: WalletClient,
  publicClient: PublicClient,
  vaultAddress: Address,
  shares: bigint
): Promise<`0x${string}`> {
  const account = walletClient.account;
  if (!account) throw new Error("No account connected");

  const hash = await walletClient.writeContract({
    address: vaultAddress,
    abi: vaultAbi,
    functionName: "withdraw",
    args: [shares],
    account,
    chain: walletClient.chain ?? null,
  });

  await publicClient.waitForTransactionReceipt({ hash });
  return hash;
}

export async function previewDeposit(
  publicClient: PublicClient,
  vaultAddress: Address,
  amount: bigint
): Promise<bigint> {
  return publicClient.readContract({
    address: vaultAddress,
    abi: vaultAbi,
    functionName: "previewDeposit",
    args: [amount],
  }) as Promise<bigint>;
}

export async function previewWithdraw(
  publicClient: PublicClient,
  vaultAddress: Address,
  shares: bigint
): Promise<bigint> {
  return publicClient.readContract({
    address: vaultAddress,
    abi: vaultAbi,
    functionName: "previewWithdraw",
    args: [shares],
  }) as Promise<bigint>;
}

export async function getExecutionHistory(
  publicClient: PublicClient,
  vaultAddress: Address,
  fromBlock: bigint = 0n
): Promise<ExecutionResult[]> {
  const logs = await publicClient.getLogs({
    address: vaultAddress,
    event: parseAbiItem(
      "event StrategySettled(bytes32 indexed resultHash, uint256 reportedAPY, uint256 timestamp, address indexed executor)"
    ),
    fromBlock,
  });

  return logs.map((log) => ({
    strategyId: "on-chain",
    resultHash: log.args.resultHash as `0x${string}`,
    reportedAPY: Number(log.args.reportedAPY ?? 0n),
    executedAt: Number(log.args.timestamp ?? 0n),
    txHash: log.transactionHash,
    executor: (log.args.executor ?? "0x") as `0x${string}`,
  }));
}
