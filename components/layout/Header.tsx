"use client";

import Link from "next/link";
import { usePrivy } from "@privy-io/react-auth";
import { useAccount } from "wagmi";

export function Header() {
  const { login, logout, authenticated, ready } = usePrivy();
  const { address } = useAccount();

  return (
    <header className="border-b border-white/5 bg-bg-dark/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-2xl border border-vault-green/20 bg-vault-green/10 shadow-glow">
              <div className="absolute inset-[7px] rounded-[10px] border border-vault-green/35" />
              <div className="h-2.5 w-2.5 rounded-full bg-vault-green" />
            </div>

            <div className="leading-none">
              <span className="vault-wordmark block text-lg font-semibold text-white">
                Strategy Vault
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.24em] text-gray-500">
                Public testnet execution
              </span>
            </div>
          </Link>

          <div>
            {authenticated && address ? (
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-vault-green/20 bg-vault-green/10 px-3 py-1.5 text-xs font-mono text-vault-green">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </span>
                <button
                  onClick={logout}
                  className="text-xs text-gray-500 transition-colors hover:text-gray-300"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={login}
                disabled={!ready}
                className="rounded-full border border-vault-green/20 bg-vault-green px-4 py-2 text-sm font-semibold text-bg-dark transition-all hover:bg-vault-green-dark hover:shadow-glow disabled:opacity-50"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
