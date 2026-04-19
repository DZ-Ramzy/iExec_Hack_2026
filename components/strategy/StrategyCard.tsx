"use client";

import type { StrategyConfig, RiskLevel } from "@/types/strategy";

type Props = {
  strategy: StrategyConfig;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

const RISK_COLORS: Record<RiskLevel, string> = {
  conservative: "bg-green-900/40 text-green-400 border-green-800",
  moderate: "bg-yellow-900/40 text-yellow-400 border-yellow-800",
  aggressive: "bg-red-900/40 text-risk-red border-red-800",
};

const RISK_LABELS: Record<RiskLevel, string> = {
  conservative: "Conservative",
  moderate: "Moderate",
  aggressive: "Aggressive",
};

export function StrategyCard({ strategy, isSelected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={() => onSelect(strategy.id)}
      className={`w-full text-left rounded-xl border p-5 transition-all ${
        isSelected
          ? "border-vault-green bg-vault-green/10"
          : "border-border-subtle bg-bg-card hover:border-gray-600"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-white">{strategy.name}</h3>
          <p className="mt-1 text-sm text-gray-400">{strategy.description}</p>
        </div>
        {isSelected && (
          <span className="ml-3 flex-shrink-0 rounded-full bg-vault-green w-5 h-5 flex items-center justify-center">
            <svg className="w-3 h-3 text-bg-dark" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3 flex-wrap">
        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${RISK_COLORS[strategy.riskLevel]}`}>
          {RISK_LABELS[strategy.riskLevel]}
        </span>
        <span className="text-xs text-gray-400">
          Target APY: <span className="text-vault-green font-semibold">{(strategy.targetAPY / 100).toFixed(1)}%</span>
        </span>
        <span className="text-xs text-gray-500">
          {strategy.protocols.join(" · ")}
        </span>
      </div>
    </button>
  );
}
