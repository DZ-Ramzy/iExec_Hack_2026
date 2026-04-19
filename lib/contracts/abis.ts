// ABI fragments — only what the frontend needs.
// Full ABIs live in deployments/localhost.json after deploy.

export const VAULT_ABI = [
  // Read
  "function totalAssets() view returns (uint256)",
  "function totalShares() view returns (uint256)",
  "function currentAPY() view returns (uint256)",
  "function lastSettleTimestamp() view returns (uint256)",
  "function executor() view returns (address)",
  "function previewDeposit(uint256 amount) view returns (uint256)",
  "function previewWithdraw(uint256 shares) view returns (uint256)",
  "function convertToShares(uint256 assets) view returns (uint256)",
  "function convertToAssets(uint256 shares) view returns (uint256)",
  // Write
  "function deposit(uint256 amount) external",
  "function withdraw(uint256 shares) external",
  "function settle(bytes32 resultHash, uint256 newAPY) external",
  // Events
  "event Deposited(address indexed user, uint256 assets, uint256 shares)",
  "event Withdrawn(address indexed user, uint256 shares, uint256 assets)",
  "event StrategyExecuted(bytes32 indexed resultHash, uint256 newAPY, uint256 timestamp)",
] as const;

export const ERC20_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
] as const;

export const CONFIDENTIAL_TOKEN_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function encryptedBalanceOf(address account) view returns (bytes32)",
] as const;
