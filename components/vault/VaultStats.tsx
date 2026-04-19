"use client";

import { formatUnits } from "viem";
import type { VaultStats } from "@/types/vault";

type Props = {
  stats: VaultStats;
  isLoading: boolean;
};

function formatUSDC(value: bigint): string {
  return parseFloat(formatUnits(value, 6)).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatAPY(bps: number): string {
  return (bps / 100).toFixed(2) + "%";
}

function formatTimestamp(ts: number): string {
  if (ts === 0) return "Never";
  return new Date(ts * 1000).toLocaleString();
}

export function VaultStats({ stats, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-border-subtle bg-bg-card p-5 animate-pulse">
            <div className="h-3 w-24 rounded bg-gray-700 mb-3" />
            <div className="h-7 w-32 rounded bg-gray-700" />
          </div>
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: "Total Value Locked",
      value: "$" + formatUSDC(stats.totalAssets),
      sub: "USDC",
    },
    {
      label: "Current APY",
      value: formatAPY(stats.currentAPY),
      sub: "annualised",
    },
    {
      label: "Last Execution",
      value: formatTimestamp(stats.lastSettleTimestamp),
      sub: "settlement",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {statItems.map(({ label, value, sub }) => (
        <div
          key={label}
          className="rounded-xl border border-border-subtle bg-bg-card p-5"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          <p className="mt-0.5 text-xs text-gray-500">{sub}</p>
        </div>
      ))}
    </div>
  );
}
