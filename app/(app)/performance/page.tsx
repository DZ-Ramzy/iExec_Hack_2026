"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAccount, usePublicClient } from "wagmi";
import type { Address } from "viem";
import { PerformanceChart } from "@/components/performance/PerformanceChart";
import { ExecutionLog } from "@/components/performance/ExecutionLog";
import { VaultStats } from "@/components/vault/VaultStats";
import { getVaultStats, getExecutionHistory } from "@/lib/contracts/vault";
import type { VaultStats as VaultStatsType } from "@/types/vault";
import type { ExecutionResult } from "@/types/strategy";
import Link from "next/link";

const VAULT_ADDRESS = (process.env.NEXT_PUBLIC_VAULT_ADDRESS ?? "") as Address;
const POLL_INTERVAL_MS = 15_000;

function ConnectPrompt() {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-8 text-center">
      <p className="text-gray-400">Connect your wallet to view settlement data.</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-12 text-center">
      <p className="text-gray-400 mb-3">No settlement data yet.</p>
      <p className="text-sm text-gray-600 mb-5">
        Submit a strategy request to see APY history and settlement logs.
      </p>
      <Link
        href="/strategy"
        className="inline-block rounded-lg bg-vault-green px-5 py-2.5 text-sm font-semibold text-bg-dark hover:bg-vault-green-dark transition-colors"
      >
        Go to Strategy
      </Link>
    </div>
  );
}

export default function PerformancePage() {
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [vaultStats, setVaultStats] = useState<VaultStatsType | null>(null);
  const [executions, setExecutions] = useState<ExecutionResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!publicClient || !VAULT_ADDRESS) return;
    try {
      const [stats, history] = await Promise.all([
        getVaultStats(publicClient, VAULT_ADDRESS),
        getExecutionHistory(publicClient, VAULT_ADDRESS, 0n),
      ]);
      setVaultStats(stats);
      setExecutions(history);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to fetch performance data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient]);

  useEffect(() => {
    if (!isConnected) return;
    fetchData();

    intervalRef.current = setInterval(fetchData, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isConnected, fetchData]);

  const chartData = executions.map((e) => ({
    timestamp: e.executedAt,
    apy: e.reportedAPY,
  }));

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Performance</h1>
        <ConnectPrompt />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Performance</h1>
          <p className="mt-1 text-sm text-gray-400">
            Executor-reported metrics are settled on-chain and refreshed every 15 seconds.
          </p>
        </div>
        {lastUpdated && (
          <p className="text-xs text-gray-600 mt-1">
            Updated {lastUpdated.toLocaleTimeString()} · refreshes every 15s
          </p>
        )}
      </div>

      {vaultStats && <VaultStats stats={vaultStats} isLoading={isLoading} />}
      {!vaultStats && isLoading && (
        <VaultStats
          stats={{ totalAssets: 0n, totalShares: 0n, currentAPY: 0, lastSettleTimestamp: 0 }}
          isLoading={true}
        />
      )}

      {!isLoading && executions.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <PerformanceChart data={chartData} />
          <ExecutionLog entries={executions} />
        </>
      )}
    </div>
  );
}
