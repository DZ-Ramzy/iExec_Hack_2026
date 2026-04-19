"use client";

import { useState } from "react";
import type { StrategyConfig } from "@/types/strategy";

type Props = {
  onGenerated: (strategy: StrategyConfig) => void;
};

export function StrategyGenerator({ onGenerated }: Props) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-strategy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error: string };
        throw new Error(err.error ?? "Strategy generation failed");
      }

      const config = (await res.json()) as StrategyConfig;
      onGenerated(config);
      setIsExpanded(false);
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vault-green/20">
            <span className="text-vault-green text-sm">AI</span>
          </div>
          <div>
            <p className="font-medium text-white">Generate with AI</p>
            <p className="text-xs text-gray-500">Live ChainGPT request for a typed strategy mandate</p>
          </div>
        </div>
        <span className={`text-gray-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <form onSubmit={handleGenerate} className="border-t border-border-subtle p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Describe your allocation goal
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. I want conservative stablecoin yield with clear risk controls"
              rows={3}
              className="w-full resize-none rounded-lg border border-border-subtle bg-bg-dark px-4 py-3 text-white placeholder-gray-600 focus:border-vault-green focus:outline-none"
              disabled={isLoading}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-900/20 border border-risk-red px-3 py-2 text-sm text-risk-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="flex items-center gap-2 rounded-lg bg-vault-green px-5 py-2.5 text-sm font-semibold text-bg-dark hover:bg-vault-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading && (
              <span className="h-4 w-4 rounded-full border-2 border-bg-dark border-t-transparent animate-spin" />
            )}
            {isLoading ? "Generating..." : "Generate Strategy"}
          </button>
        </form>
      )}
    </div>
  );
}
