"use client";

import { useState } from "react";
import type { WithdrawState } from "@/types/vault";

type Props = {
  shares: bigint;
  previewAssets: bigint;
  onWithdraw: (shares: bigint) => Promise<void>;
  state: WithdrawState;
  errorMessage: string | null;
};

const ASSET_SYMBOL = process.env.NEXT_PUBLIC_ASSET_SYMBOL ?? "USDC";
const ASSET_DECIMALS = Number(process.env.NEXT_PUBLIC_ASSET_DECIMALS ?? 6);
const ASSET_SCALE = 10 ** ASSET_DECIMALS;

export function WithdrawForm({ shares, previewAssets, onWithdraw, state, errorMessage }: Props) {
  const [inputValue, setInputValue] = useState("");

  const isDisabled = state !== "idle";

  function handleMax() {
    setInputValue((Number(shares) / ASSET_SCALE).toFixed(6));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(inputValue);
    if (isNaN(parsed) || parsed <= 0) return;
    const sharesBigInt = BigInt(Math.floor(parsed * ASSET_SCALE));
    await onWithdraw(sharesBigInt);
  }

  const buttonLabel: Record<WithdrawState, string> = {
    idle: "Withdraw",
    withdrawing: "Withdrawing...",
    success: "Withdrawn",
    error: "Retry",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Shares to burn
        </label>
        <div className="relative">
          <input
            type="number"
            min="0"
            step="0.000001"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="0.000000"
            disabled={isDisabled}
            className="w-full rounded-lg border border-border-subtle bg-bg-dark px-4 py-3 pr-16 text-white placeholder-gray-600 focus:border-vault-green focus:outline-none disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleMax}
            disabled={isDisabled}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-vault-green hover:text-vault-green-dark disabled:opacity-50"
          >
            MAX
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Your shares: {(Number(shares) / ASSET_SCALE).toFixed(6)}
        </p>
        {previewAssets > 0n && (
          <p className="mt-1 text-xs text-vault-green">
            ≈ {(Number(previewAssets) / ASSET_SCALE).toFixed(2)} {ASSET_SYMBOL} to receive
          </p>
        )}
      </div>

      {errorMessage && (
        <p className="rounded-lg bg-red-900/20 border border-risk-red px-3 py-2 text-sm text-risk-red">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isDisabled || inputValue === "" || shares === 0n}
        className="w-full rounded-lg border border-vault-green py-3 text-sm font-semibold text-vault-green hover:bg-vault-green hover:text-bg-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {buttonLabel[state]}
      </button>
    </form>
  );
}
