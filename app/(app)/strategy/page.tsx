"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import type { Address } from "viem";
import { StrategyCard } from "@/components/strategy/StrategyCard";
import { StrategyGenerator } from "@/components/strategy/StrategyGenerator";
import { RiskScore } from "@/components/strategy/RiskScore";
import type { StrategyConfig, ExecutionResult, ExecutionState } from "@/types/strategy";
import type { RiskAssessment } from "@/types/chaingpt";
import { STRATEGY_TEMPLATES } from "@/lib/strategies/templates";
import { settleVault } from "@/lib/contracts/vault";

const VAULT_ADDRESS = (process.env.NEXT_PUBLIC_VAULT_ADDRESS ?? "") as Address;

function ConnectPrompt() {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-8 text-center">
      <p className="text-gray-400">Connect your wallet to select and execute a strategy.</p>
    </div>
  );
}

const EXECUTION_LABELS: Record<ExecutionState, string> = {
  idle: "",
  generating: "Encrypting strategy config…",
  "enclave-running": "Executing inside secure enclave…",
  settling: "Settling result on-chain…",
  complete: "Execution complete. Result settled on-chain.",
  error: "",
};

export default function StrategyPage() {
  const router = useRouter();
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generatedStrategy, setGeneratedStrategy] = useState<StrategyConfig | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [riskLoading, setRiskLoading] = useState(false);
  const [riskError, setRiskError] = useState<string | null>(null);
  const [executionState, setExecutionState] = useState<ExecutionState>("idle");
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [showAggressiveModal, setShowAggressiveModal] = useState(false);

  const allStrategies = generatedStrategy
    ? [generatedStrategy, ...STRATEGY_TEMPLATES]
    : STRATEGY_TEMPLATES;

  const selectedStrategy = allStrategies.find((s) => s.id === selectedId) ?? null;

  async function fetchRiskScore(strategy: StrategyConfig) {
    setRiskLoading(true);
    setRiskError(null);
    setRiskAssessment(null);
    try {
      const res = await fetch("/api/risk-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategyId: strategy.id,
          strategyName: strategy.name,
          riskLevel: strategy.riskLevel,
          targetAPY: strategy.targetAPY,
          protocols: strategy.protocols,
          allocationParams: strategy.allocationParams,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error: string };
        throw new Error(err.error ?? "Risk score fetch failed");
      }
      const data = (await res.json()) as RiskAssessment;
      setRiskAssessment(data);
    } catch (err) {
      setRiskError(err instanceof Error ? err.message : String(err));
    } finally {
      setRiskLoading(false);
    }
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    const strategy = allStrategies.find((s) => s.id === id);
    if (strategy) fetchRiskScore(strategy);
  }

  function handleGenerated(strategy: StrategyConfig) {
    const withTimestamp = { ...strategy, createdAt: Math.floor(Date.now() / 1000) };
    setGeneratedStrategy(withTimestamp);
    setSelectedId(withTimestamp.id);
    fetchRiskScore(withTimestamp);
  }

  async function executeStrategy() {
    if (!selectedStrategy || !walletClient || !publicClient) return;
    if (!VAULT_ADDRESS) {
      setExecutionError("Vault address not configured. Run the deploy script first.");
      return;
    }

    setExecutionError(null);
    try {
      // Step 1: Encrypt config + call NOX execution API
      setExecutionState("generating");
      const strategyWithTimestamp = {
        ...selectedStrategy,
        createdAt: selectedStrategy.createdAt || Math.floor(Date.now() / 1000),
      };

      const res = await fetch("/api/execute-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategyConfig: strategyWithTimestamp }),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error: string };
        throw new Error(err.error ?? "Execution failed");
      }

      setExecutionState("enclave-running");
      // The API already did the 2s mock delay; this state shows briefly
      await new Promise<void>((r) => setTimeout(r, 500));

      const result = (await res.json()) as ExecutionResult;

      // Step 2: Settle on-chain
      setExecutionState("settling");
      await settleVault(
        walletClient,
        publicClient,
        VAULT_ADDRESS,
        result.resultHash,
        BigInt(result.reportedAPY)
      );

      setExecutionState("complete");
      setTimeout(() => {
        router.push("/performance");
      }, 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setExecutionError(msg.length > 200 ? msg.slice(0, 200) + "…" : msg);
      setExecutionState("error");
    }
  }

  function handleExecuteClick() {
    if (!selectedStrategy) return;
    if (selectedStrategy.riskLevel === "aggressive") {
      setShowAggressiveModal(true);
    } else {
      executeStrategy();
    }
  }

  const canExecute =
    executionState === "idle" &&
    selectedStrategy !== null &&
    riskAssessment !== null &&
    !riskLoading &&
    isConnected;

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Strategy</h1>
        <ConnectPrompt />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Strategy</h1>
        <p className="mt-1 text-sm text-gray-400">
          Select a template or generate a custom strategy with AI.
        </p>
      </div>

      {/* AI Generator */}
      <StrategyGenerator onGenerated={handleGenerated} />

      {/* Strategy Templates */}
      <div>
        <h2 className="text-sm font-medium uppercase tracking-wider text-gray-400 mb-3">
          Templates
        </h2>
        <div className="space-y-3">
          {allStrategies.map((strategy) => (
            <StrategyCard
              key={strategy.id}
              strategy={strategy}
              isSelected={selectedId === strategy.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>

      {/* Risk Score */}
      {selectedStrategy && (
        <RiskScore
          assessment={riskAssessment}
          isLoading={riskLoading}
          error={riskError}
        />
      )}

      {/* Execution */}
      {selectedStrategy && (
        <div className="rounded-xl border border-border-subtle bg-bg-card p-6">
          <h2 className="text-lg font-semibold text-white mb-2">Execute Strategy</h2>
          <p className="text-sm text-gray-400 mb-4">
            Strategy: <span className="text-white font-medium">{selectedStrategy.name}</span>
            <span className="ml-2 text-gray-600 text-xs">— execution is private, results are on-chain</span>
          </p>

          {executionState !== "idle" && executionState !== "error" && (
            <div className="mb-4 flex items-center gap-3 rounded-lg bg-vault-green/10 border border-vault-green/30 px-4 py-3">
              {executionState !== "complete" && (
                <span className="inline-block h-4 w-4 rounded-full border-2 border-vault-green border-t-transparent animate-spin" />
              )}
              {executionState === "complete" && (
                <span className="text-vault-green">✓</span>
              )}
              <p className="text-sm text-vault-green">{EXECUTION_LABELS[executionState]}</p>
            </div>
          )}

          {executionError && (
            <p className="mb-4 rounded-lg bg-red-900/20 border border-risk-red px-3 py-2 text-sm text-risk-red">
              {executionError}
            </p>
          )}

          {!riskAssessment && !riskLoading && selectedStrategy && (
            <p className="mb-4 text-xs text-yellow-500">
              Risk score is loading — execute button unlocks once risk assessment completes.
            </p>
          )}

          <button
            onClick={handleExecuteClick}
            disabled={!canExecute}
            className="w-full rounded-lg bg-vault-green py-3 text-sm font-semibold text-bg-dark hover:bg-vault-green-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {executionState === "idle" || executionState === "error"
              ? "Execute Strategy"
              : "Executing…"}
          </button>
        </div>
      )}

      {/* Aggressive confirmation modal */}
      {showAggressiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="rounded-xl border border-risk-red bg-bg-card p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-2">High Risk Strategy</h3>
            <p className="text-sm text-gray-400 mb-4">
              This strategy is rated <span className="text-risk-red font-semibold">Aggressive</span>.
              It carries higher execution risk and potential for loss.
              Are you sure you want to proceed?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAggressiveModal(false)}
                className="flex-1 rounded-lg border border-border-subtle py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowAggressiveModal(false);
                  executeStrategy();
                }}
                className="flex-1 rounded-lg bg-risk-red py-2 text-sm font-semibold text-white hover:opacity-80 transition-opacity"
              >
                Execute Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
