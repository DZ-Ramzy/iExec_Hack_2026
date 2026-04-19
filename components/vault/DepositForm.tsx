"use client";

import { useState } from "react";
import type { DepositState } from "@/types/vault";

type Props = {
  usdcBalance: bigint;
  onDeposit: (amount: bigint) => Promise<void>;
  state: DepositState;
  errorMessage: string | null;
};

export function DepositForm({ usdcBalance, onDeposit, state, errorMessage }: Props) {
  const [inputValue, setInputValue] = useState("");

  const isDisabled = state !== "idle" && state !== "approved";

  function handleMax() {
    const bal = Number(usdcBalance) / 1e6;
    setInputValue(bal.toFixed(2));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(inputValue);
    if (isNaN(parsed) || parsed <= 0) return;
    const amountBigInt = BigInt(Math.floor(parsed * 1e6));
    await onDeposit(amountBigInt);
  }

  const buttonLabel: Record<DepositState, string> = {
    idle: "Approve USDC",
    approving: "Approving…",
    approved: "Deposit",
    depositing: "Depositing…",
    success: "Deposited",
    error: "Retry",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Amount (USDC)
        </label>
        <div className="relative">
          <input
            type="number"
            min="0"
            step="0.01"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="0.00"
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
          Balance: {(Number(usdcBalance) / 1e6).toFixed(2)} USDC
        </p>
      </div>

      {errorMessage && (
        <p className="rounded-lg bg-red-900/20 border border-risk-red px-3 py-2 text-sm text-risk-red">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isDisabled || inputValue === ""}
        className="w-full rounded-lg bg-vault-green py-3 text-sm font-semibold text-bg-dark hover:bg-vault-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {buttonLabel[state]}
      </button>
    </form>
  );
}
