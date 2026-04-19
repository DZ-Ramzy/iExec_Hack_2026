export type VaultStats = {
  totalAssets: bigint;
  totalShares: bigint;
  /** APY in basis points */
  currentAPY: number;
  lastSettleTimestamp: number;
};

export type UserPosition = {
  shares: bigint;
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
