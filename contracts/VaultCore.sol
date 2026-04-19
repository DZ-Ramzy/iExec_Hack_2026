// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./ConfidentialToken.sol";

/**
 * @title VaultCore
 * @dev Core vault contract. Handles deposit, withdraw, share accounting,
 *      and settlement of confidential execution results.
 *
 * Share accounting follows ERC-4626 ratio math:
 *   - First deposit: shares = assets (1:1)
 *   - Subsequent: shares = (assets * totalShares) / totalAssets
 *
 * The `settle()` function is called by the off-chain executor after a
 * confidential execution completes. It records the result hash and updates
 * the reported APY. No execution state is stored — only sanitised output.
 */
contract VaultCore is Ownable, ReentrancyGuard {
    IERC20 public immutable asset;
    ConfidentialToken public immutable share;

    uint256 public totalAssets;
    uint256 public totalShares;

    /// @dev APY in basis points (500 = 5.00%)
    uint256 public currentAPY;

    uint256 public lastSettleTimestamp;

    /// @dev Address authorised to call settle(). Set to the deployer; updateable by owner.
    address public executor;

    // ────────────────────────────────────────────────────────────────────────
    // Events — sanitised: no raw positions or strategy params emitted
    // ────────────────────────────────────────────────────────────────────────

    event Deposited(address indexed user, uint256 assets, uint256 shares);
    event Withdrawn(address indexed user, uint256 shares, uint256 assets);

    /// @dev Only resultHash and APY are emitted. Strategy internals stay in the TEE.
    event StrategyExecuted(bytes32 indexed resultHash, uint256 newAPY, uint256 timestamp);

    // ────────────────────────────────────────────────────────────────────────
    // Constructor
    // ────────────────────────────────────────────────────────────────────────

    constructor(address asset_, address share_, address executor_)
        Ownable(msg.sender)
    {
        require(asset_ != address(0), "VaultCore: zero asset");
        require(share_ != address(0), "VaultCore: zero share");
        require(executor_ != address(0), "VaultCore: zero executor");

        asset = IERC20(asset_);
        share = ConfidentialToken(share_);
        executor = executor_;
    }

    // ────────────────────────────────────────────────────────────────────────
    // Core functions
    // ────────────────────────────────────────────────────────────────────────

    /**
     * @dev Deposit `amount` of asset tokens and receive vault shares.
     */
    function deposit(uint256 amount) external nonReentrant {
        require(amount > 0, "VaultCore: zero amount");

        uint256 newShares = convertToShares(amount);
        require(newShares > 0, "VaultCore: zero shares");

        totalAssets += amount;
        totalShares += newShares;

        // Pull asset from depositor
        bool ok = asset.transferFrom(msg.sender, address(this), amount);
        require(ok, "VaultCore: transfer failed");

        // Mint Confidential Token shares
        share.mint(msg.sender, newShares);

        emit Deposited(msg.sender, amount, newShares);
    }

    /**
     * @dev Burn `shares` and receive proportional underlying assets.
     */
    function withdraw(uint256 shares_) external nonReentrant {
        require(shares_ > 0, "VaultCore: zero shares");
        require(share.balanceOf(msg.sender) >= shares_, "VaultCore: insufficient shares");

        uint256 assets = convertToAssets(shares_);
        require(assets > 0, "VaultCore: zero assets out");
        require(totalAssets >= assets, "VaultCore: insufficient liquidity");

        totalShares -= shares_;
        totalAssets -= assets;

        // Burn shares
        share.burn(msg.sender, shares_);

        // Return assets
        bool ok = asset.transfer(msg.sender, assets);
        require(ok, "VaultCore: transfer failed");

        emit Withdrawn(msg.sender, shares_, assets);
    }

    /**
     * @dev Record confidential execution result on-chain.
     *      Only the result hash and new APY are stored — no strategy internals.
     *      Callable only by the authorised executor address.
     */
    function settle(bytes32 resultHash, uint256 newAPY) external {
        require(msg.sender == executor, "VaultCore: not executor");
        require(resultHash != bytes32(0), "VaultCore: empty result");

        currentAPY = newAPY;
        lastSettleTimestamp = block.timestamp;

        emit StrategyExecuted(resultHash, newAPY, block.timestamp);
    }

    /**
     * @dev Update the executor address. Only callable by owner.
     */
    function setExecutor(address newExecutor) external onlyOwner {
        require(newExecutor != address(0), "VaultCore: zero executor");
        executor = newExecutor;
    }

    // ────────────────────────────────────────────────────────────────────────
    // View helpers
    // ────────────────────────────────────────────────────────────────────────

    function previewDeposit(uint256 amount) external view returns (uint256) {
        return convertToShares(amount);
    }

    function previewWithdraw(uint256 shares_) external view returns (uint256) {
        return convertToAssets(shares_);
    }

    function convertToShares(uint256 assets) public view returns (uint256) {
        if (totalShares == 0 || totalAssets == 0) {
            return assets; // 1:1 on first deposit
        }
        return (assets * totalShares) / totalAssets;
    }

    function convertToAssets(uint256 shares_) public view returns (uint256) {
        if (totalShares == 0) return 0;
        return (shares_ * totalAssets) / totalShares;
    }
}
