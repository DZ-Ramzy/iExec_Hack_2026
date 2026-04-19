// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./VaultShareToken.sol";

/**
 * @title VaultCore
 * @dev Core vault contract. Handles deposit, withdraw, share accounting,
 *      and settlement of executor-reported strategy results.
 *
 * Share accounting follows ERC-4626 ratio math:
 *   - First deposit: shares = assets (1:1)
 *   - Subsequent: shares = (assets * totalShares) / totalAssets
 *
 * The `settle()` function is called by the authorised off-chain executor after
 * it processes a strategy request. It records a request hash and the latest
 * reported APY. No protocol-specific execution state is stored on-chain.
 */
contract VaultCore is Ownable, ReentrancyGuard {
    IERC20 public immutable asset;
    VaultShareToken public immutable share;

    uint256 public totalAssets;
    uint256 public totalShares;

    /// @dev APY in basis points (500 = 5.00%)
    uint256 public currentAPY;

    uint256 public lastSettleTimestamp;

    /// @dev Address authorised to call settle(). Updateable by owner.
    address public executor;

    event Deposited(address indexed user, uint256 assets, uint256 shares);
    event Withdrawn(address indexed user, uint256 shares, uint256 assets);
    event StrategySettled(
        bytes32 indexed resultHash,
        uint256 reportedAPY,
        uint256 timestamp,
        address indexed executor
    );

    constructor(address asset_, address share_, address executor_)
        Ownable(msg.sender)
    {
        require(asset_ != address(0), "VaultCore: zero asset");
        require(share_ != address(0), "VaultCore: zero share");
        require(executor_ != address(0), "VaultCore: zero executor");

        asset = IERC20(asset_);
        share = VaultShareToken(share_);
        executor = executor_;
    }

    function deposit(uint256 amount) external nonReentrant {
        require(amount > 0, "VaultCore: zero amount");

        uint256 newShares = convertToShares(amount);
        require(newShares > 0, "VaultCore: zero shares");

        totalAssets += amount;
        totalShares += newShares;

        bool ok = asset.transferFrom(msg.sender, address(this), amount);
        require(ok, "VaultCore: transfer failed");

        share.mint(msg.sender, newShares);

        emit Deposited(msg.sender, amount, newShares);
    }

    function withdraw(uint256 shares_) external nonReentrant {
        require(shares_ > 0, "VaultCore: zero shares");
        require(share.balanceOf(msg.sender) >= shares_, "VaultCore: insufficient shares");

        uint256 assets = convertToAssets(shares_);
        require(assets > 0, "VaultCore: zero assets out");
        require(totalAssets >= assets, "VaultCore: insufficient liquidity");

        totalShares -= shares_;
        totalAssets -= assets;

        share.burn(msg.sender, shares_);

        bool ok = asset.transfer(msg.sender, assets);
        require(ok, "VaultCore: transfer failed");

        emit Withdrawn(msg.sender, shares_, assets);
    }

    /**
     * @dev Record executor-reported strategy output on-chain.
     *      Only a request hash and reported APY are stored.
     */
    function settle(bytes32 resultHash, uint256 newAPY) external {
        require(msg.sender == executor, "VaultCore: not executor");
        require(resultHash != bytes32(0), "VaultCore: empty result");

        currentAPY = newAPY;
        lastSettleTimestamp = block.timestamp;

        emit StrategySettled(resultHash, newAPY, block.timestamp, msg.sender);
    }

    function setExecutor(address newExecutor) external onlyOwner {
        require(newExecutor != address(0), "VaultCore: zero executor");
        executor = newExecutor;
    }

    function previewDeposit(uint256 amount) external view returns (uint256) {
        return convertToShares(amount);
    }

    function previewWithdraw(uint256 shares_) external view returns (uint256) {
        return convertToAssets(shares_);
    }

    function convertToShares(uint256 assets) public view returns (uint256) {
        if (totalShares == 0 || totalAssets == 0) {
            return assets;
        }
        return (assets * totalShares) / totalAssets;
    }

    function convertToAssets(uint256 shares_) public view returns (uint256) {
        if (totalShares == 0) return 0;
        return (shares_ * totalAssets) / totalShares;
    }
}
