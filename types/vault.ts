export type VaultStats = {
  totalAssets: bigint;
  totalShares: bigint;
  /** APY in basis points */
  currentAPY: number;
  lastSettleTimestamp: number;
};

export type UserPosition = {
  shares: bigint;
  /** Opaque keccak256 hash of (address, balance, nonce) — not the actual balance */
  encryptedBalance: `0x${string}`;
  depositedAt: number;
};

export type DepositState =
  | "idle"
  | "approving"
  | "approved"
  | "depositing"
  | "success"
  | "error";

export type WithdrawState =
  | "idle"
  | "withdrawing"
  | "success"
  | "error";
