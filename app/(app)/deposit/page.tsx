"use client";

import { useState, useEffect, useCallback } from "react";
import { formatUnits } from "viem";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import type { Address } from "viem";
import { DepositForm } from "@/components/vault/DepositForm";
import { WithdrawForm } from "@/components/vault/WithdrawForm";
import { VaultStats } from "@/components/vault/VaultStats";
import { approveToken, getAllowance, getTokenBalance } from "@/lib/contracts/token";
import {
  depositToVault,
  withdrawFromVault,
  getVaultStats,
  getUserPosition,
  previewWithdraw,
} from "@/lib/contracts/vault";
import type { DepositState, WithdrawState, VaultStats as VaultStatsType, UserPosition } from "@/types/vault";

const VAULT_ADDRESS = (process.env.NEXT_PUBLIC_VAULT_ADDRESS ?? "") as Address;
const USDC_ADDRESS = (process.env.NEXT_PUBLIC_USDC_ADDRESS ?? "") as Address;
const SHARE_ADDRESS = (process.env.NEXT_PUBLIC_SHARE_TOKEN_ADDRESS ?? "") as Address;
const ASSET_SYMBOL = process.env.NEXT_PUBLIC_ASSET_SYMBOL ?? "USDC";
const ASSET_DECIMALS = Number(process.env.NEXT_PUBLIC_ASSET_DECIMALS ?? 6);

function ConnectPrompt() {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-8 text-center">
      <p className="text-gray-400">Connect your wallet to deposit or withdraw.</p>
    </div>
  );
}

export default function DepositPage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [vaultStats, setVaultStats] = useState<VaultStatsType | null>(null);
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<bigint>(0n);
  const [previewAssets, setPreviewAssets] = useState<bigint>(0n);
  const [statsLoading, setStatsLoading] = useState(true);

  const [depositState, setDepositState] = useState<DepositState>("idle");
  const [depositError, setDepositError] = useState<string | null>(null);
  const [withdrawState, setWithdrawState] = useState<WithdrawState>("idle");
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!publicClient || !address || !VAULT_ADDRESS || !USDC_ADDRESS) return;
    try {
      const [stats, pos, bal] = await Promise.all([
        getVaultStats(publicClient, VAULT_ADDRESS),
        getUserPosition(publicClient, SHARE_ADDRESS, address),
        getTokenBalance(publicClient, USDC_ADDRESS, address),
      ]);
      setVaultStats(stats);
      setPosition(pos);
      setUsdcBalance(bal);

      if (pos.shares > 0n) {
        const assets = await previewWithdraw(publicClient, VAULT_ADDRESS, pos.shares);
        setPreviewAssets(assets);
      } else {
        setPreviewAssets(0n);
      }
    } catch (err) {
      console.error("Failed to refresh data:", err);
    } finally {
      setStatsLoading(false);
    }
  }, [publicClient, address]);

  useEffect(() => {
    if (isConnected) refreshData();
  }, [isConnected, refreshData]);

  async function handleDeposit(amount: bigint) {
    if (!walletClient || !publicClient || !address) return;
    setDepositError(null);
    try {
      const allowance = await getAllowance(publicClient, USDC_ADDRESS, address, VAULT_ADDRESS);
      if (allowance < amount) {
        setDepositState("approving");
        await approveToken(walletClient, publicClient, USDC_ADDRESS, VAULT_ADDRESS, amount);
        setDepositState("approved");
      } else {
        setDepositState("approved");
      }

      setDepositState("depositing");
      await depositToVault(walletClient, publicClient, VAULT_ADDRESS, amount);
      setDepositState("success");
      await refreshData();
      setTimeout(() => setDepositState("idle"), 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setDepositError(msg.length > 120 ? msg.slice(0, 120) + "..." : msg);
      setDepositState("error");
      setTimeout(() => setDepositState("idle"), 5000);
    }
  }

  async function handleWithdraw(shares: bigint) {
    if (!walletClient || !publicClient) return;
    setWithdrawError(null);
    try {
      setWithdrawState("withdrawing");
      await withdrawFromVault(walletClient, publicClient, VAULT_ADDRESS, shares);
      setWithdrawState("success");
      await refreshData();
      setTimeout(() => setWithdrawState("idle"), 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setWithdrawError(msg.length > 120 ? msg.slice(0, 120) + "..." : msg);
      setWithdrawState("error");
      setTimeout(() => setWithdrawState("idle"), 5000);
    }
  }

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Deposit & Withdraw</h1>
        <ConnectPrompt />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Deposit & Withdraw</h1>
        <p className="mt-1 text-sm text-gray-400">
          Vault shares are standard ERC-20 receipts backed by the vault asset on public testnet.
        </p>
      </div>

      {vaultStats && <VaultStats stats={vaultStats} isLoading={statsLoading} />}
      {!vaultStats && statsLoading && (
        <VaultStats
          stats={{ totalAssets: 0n, totalShares: 0n, currentAPY: 0, lastSettleTimestamp: 0 }}
          isLoading={true}
        />
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Deposit</h2>
          <DepositForm
            usdcBalance={usdcBalance}
            onDeposit={handleDeposit}
            state={depositState}
            errorMessage={depositError}
          />
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Withdraw</h2>
          {position && (
            <WithdrawForm
              shares={position.shares}
              previewAssets={previewAssets}
              onWithdraw={handleWithdraw}
              state={withdrawState}
              errorMessage={withdrawError}
            />
          )}
          {position && position.shares > 0n && (
            <div className="mt-4 rounded-lg bg-bg-dark border border-border-subtle px-3 py-2">
              <p className="text-xs text-gray-500">Share balance</p>
              <p className="font-mono text-sm text-gray-300 mt-0.5">
                {formatUnits(position.shares, ASSET_DECIMALS)} {ASSET_SYMBOL}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
