"use client";

import { useState, useEffect, useCallback } from "react";
import { useAccount, usePublicClient } from "wagmi";
import type { Address } from "viem";
import Link from "next/link";
import { VaultStats } from "@/components/vault/VaultStats";
import { getUserPosition, getVaultStats } from "@/lib/contracts/vault";
import type { VaultStats as VaultStatsType, UserPosition } from "@/types/vault";

const VAULT_ADDRESS = (process.env.NEXT_PUBLIC_VAULT_ADDRESS ?? "") as Address;
const SHARE_ADDRESS = (process.env.NEXT_PUBLIC_SHARE_TOKEN_ADDRESS ?? "") as Address;

const PLACEHOLDER_STATS: VaultStatsType = {
  totalAssets: 0n,
  totalShares: 0n,
  currentAPY: 0,
  lastSettleTimestamp: 0,
};

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [vaultStats, setVaultStats] = useState<VaultStatsType | null>(null);
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!publicClient || !address || !VAULT_ADDRESS || !SHARE_ADDRESS) return;
    setIsLoading(true);
    try {
      const [stats, pos] = await Promise.all([
        getVaultStats(publicClient, VAULT_ADDRESS),
        getUserPosition(publicClient, SHARE_ADDRESS, address),
      ]);
      setVaultStats(stats);
      setPosition(pos);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, address]);

  useEffect(() => {
    if (isConnected) fetchData();
  }, [isConnected, fetchData]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Vault Dashboard</h1>
        <p className="mt-1 text-sm text-gray-400">
          Private strategy vault — balances and execution details are encrypted.
        </p>
      </div>

      <VaultStats
        stats={vaultStats ?? PLACEHOLDER_STATS}
        isLoading={isLoading || (!vaultStats && isConnected)}
      />

      <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
        <h2 className="text-sm font-medium uppercase tracking-wider text-gray-400 mb-3">
          Your Position
        </h2>
        {!isConnected ? (
          <p className="text-sm text-gray-600">Connect your wallet to view your position.</p>
        ) : position && position.shares > 0n ? (
          <div className="space-y-3">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-gray-500">Shares (masked)</p>
                <p className="text-lg font-mono font-semibold text-white">
                  ████████
                  <span className="ml-2 text-xs text-gray-600 font-sans font-normal">Confidential Token</span>
                </p>
              </div>
              <div className="h-8 w-px bg-border-subtle" />
              <div>
                <p className="text-xs text-gray-500">Encrypted balance</p>
                <p className="font-mono text-xs text-gray-400 mt-0.5">
                  {position.encryptedBalance.slice(0, 14)}…
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-600">
              Balance is stored as an encrypted hash on-chain — readable only by you.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-500 mb-3">No position yet.</p>
            <Link
              href="/deposit"
              className="inline-block rounded-lg bg-vault-green px-4 py-2 text-sm font-semibold text-bg-dark hover:bg-vault-green-dark transition-colors"
            >
              Deposit to start
            </Link>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
          <h2 className="text-sm font-medium uppercase tracking-wider text-gray-400 mb-3">
            Quick Actions
          </h2>
          <div className="flex flex-col gap-2">
            <Link
              href="/strategy"
              className="rounded-lg bg-vault-green/10 border border-vault-green/30 px-4 py-3 text-sm text-vault-green hover:bg-vault-green/20 transition-colors"
            >
              → Select or generate a strategy
            </Link>
            <Link
              href="/deposit"
              className="rounded-lg bg-bg-dark border border-border-subtle px-4 py-3 text-sm text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
            >
              → Deposit / Withdraw
            </Link>
            <Link
              href="/performance"
              className="rounded-lg bg-bg-dark border border-border-subtle px-4 py-3 text-sm text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
            >
              → View performance
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
          <h2 className="text-sm font-medium uppercase tracking-wider text-gray-400 mb-3">
            Privacy Status
          </h2>
          <div className="space-y-2">
            {[
              { label: "Balances", status: "Encrypted" },
              { label: "Strategy params", status: "Private" },
              { label: "Execution logs", status: "In TEE" },
              { label: "Results", status: "On-chain" },
            ].map(({ label, status }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-400">{label}</span>
                <span className="font-medium text-vault-green">{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
