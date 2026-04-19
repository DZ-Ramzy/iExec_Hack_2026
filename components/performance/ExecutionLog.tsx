"use client";

import type { ExecutionResult } from "@/types/strategy";

type Props = {
  entries: ExecutionResult[];
};

export function ExecutionLog({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Execution Log</h3>
        <p className="text-sm text-gray-600 italic">No executions recorded.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
      <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-4">Execution Log</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="pb-3 text-left text-xs font-medium text-gray-500">Result Hash</th>
              <th className="pb-3 text-left text-xs font-medium text-gray-500">APY</th>
              <th className="pb-3 text-left text-xs font-medium text-gray-500">PnL</th>
              <th className="pb-3 text-left text-xs font-medium text-gray-500">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {entries.map((entry) => (
              <tr key={entry.resultHash} className="py-2">
                <td className="py-3 pr-4 font-mono text-xs text-gray-400">
                  {entry.resultHash.slice(0, 10)}…{entry.resultHash.slice(-6)}
                </td>
                <td className="py-3 pr-4 text-vault-green font-semibold">
                  {(entry.reportedAPY / 100).toFixed(2)}%
                </td>
                <td className={`py-3 pr-4 font-semibold ${entry.pnlBps >= 0 ? "text-vault-green" : "text-risk-red"}`}>
                  {entry.pnlBps >= 0 ? "+" : ""}{(entry.pnlBps / 100).toFixed(2)}%
                </td>
                <td className="py-3 text-xs text-gray-500">
                  {new Date(entry.executedAt * 1000).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
