"use client";

import type { RiskAssessment } from "@/types/chaingpt";
import type { RiskLevel } from "@/types/strategy";

type Props = {
  assessment: RiskAssessment | null;
  isLoading: boolean;
  error: string | null;
};

const LEVEL_COLORS: Record<RiskLevel, string> = {
  conservative: "text-green-400",
  moderate: "text-yellow-400",
  aggressive: "text-risk-red",
};

const LEVEL_BAR_COLORS: Record<RiskLevel, string> = {
  conservative: "bg-green-500",
  moderate: "bg-yellow-500",
  aggressive: "bg-risk-red",
};

export function RiskScore({ assessment, isLoading, error }: Props) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-border-subtle bg-bg-card p-5 animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="h-4 w-32 rounded bg-gray-700" />
          <div className="h-8 w-16 rounded bg-gray-700" />
        </div>
        <div className="h-2 w-full rounded bg-gray-700 mb-4" />
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-3 w-3/4 rounded bg-gray-700" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-orange-900 bg-orange-900/10 p-5">
        <p className="text-sm font-medium text-orange-400 mb-1">Risk assessment unavailable</p>
        <p className="text-sm text-orange-300/80">{error}</p>
        <p className="text-xs text-gray-500 mt-2">
          You may still proceed, but review strategy details carefully.
        </p>
      </div>
    );
  }

  if (!assessment) return null;

  const { score, level, factors, recommendation } = assessment;

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-medium uppercase tracking-wider text-gray-400">
          Risk Assessment
        </h3>
        <div className="text-right">
          <p className={`text-3xl font-bold ${LEVEL_COLORS[level]}`}>{score}</p>
          <p className={`text-xs font-medium ${LEVEL_COLORS[level]}`}>/ 100</p>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Low risk</span>
          <span>High risk</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-800">
          <div
            className={`h-2 rounded-full transition-all ${LEVEL_BAR_COLORS[level]}`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>

      {/* Level badge */}
      <div className="mb-4">
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
          level === "conservative"
            ? "bg-green-900/40 border border-green-800 text-green-400"
            : level === "moderate"
            ? "bg-yellow-900/40 border border-yellow-800 text-yellow-400"
            : "bg-red-900/40 border border-red-800 text-risk-red"
        }`}>
          {level}
        </span>
      </div>

      {/* Risk factors */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Risk Factors</p>
        <ul className="space-y-1.5">
          {factors.map((factor, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
              <span className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${LEVEL_BAR_COLORS[level]}`} />
              {factor}
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendation */}
      <div className="rounded-lg bg-bg-dark border border-border-subtle px-4 py-3">
        <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wide">Recommendation</p>
        <p className="text-sm text-gray-300">{recommendation}</p>
      </div>
    </div>
  );
}
