// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ConfidentialToken
 * @dev Vault share token with an encrypted balance layer.
 *
 * MVP implementation: the "encrypted" balance is a keccak256 hash of
 * (account, balance, nonce). This is NOT real encryption — it is a
 * placeholder that demonstrates the interface.
 *
 * IMPORTANT: When integrating the real iExec Confidential Token standard,
 * this contract must be completely replaced. The real implementation uses
 * TFHE (Fully Homomorphic Encryption) via iExec's SDK. The keccak256 hash
 * approach here is structurally incompatible with TFHE — it is used only to
 * establish the correct interface for the MVP.
 *
 * Shares are non-transferable in MVP to reduce complexity.
 * Ownable: only VaultCore can mint/burn.
 */
contract ConfidentialToken is ERC20, Ownable {
    mapping(address => bytes32) private _encryptedBalances;
    uint256 private _nonce;

    event EncryptedBalanceUpdated(address indexed account, bytes32 encryptedBalance);

    constructor(string memory name, string memory symbol)
        ERC20(name, symbol)
        Ownable(msg.sender)
    {}

    /**
     * @dev Mint shares. Only callable by VaultCore (owner).
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
        _updateEncryptedBalance(to);
    }

    /**
     * @dev Burn shares. Only callable by VaultCore (owner).
     */
    function burn(address from, uint256 amount) external onlyOwner {
        _burn(from, amount);
        _updateEncryptedBalance(from);
    }

    /**
     * @dev Recompute and store the encrypted balance for an account.
     *      Called automatically after mint/burn. Can also be called by owner.
     */
    function updateEncryptedBalance(address account) external onlyOwner {
        _updateEncryptedBalance(account);
    }

    /**
     * @dev Returns the opaque encrypted balance hash for an account.
     *      In the real iExec implementation this would return an FHE ciphertext.
     */
    function encryptedBalanceOf(address account) external view returns (bytes32) {
        return _encryptedBalances[account];
    }

    /**
     * @dev Prevent transfers — shares are non-transferable in MVP.
     */
    function transfer(address, uint256) public pure override returns (bool) {
        revert("ConfidentialToken: non-transferable");
    }

    function transferFrom(address, address, uint256) public pure override returns (bool) {
        revert("ConfidentialToken: non-transferable");
    }

    // ────────────────────────────────────────────────────────────────────────
    // Internal
    // ────────────────────────────────────────────────────────────────────────

    function _updateEncryptedBalance(address account) internal {
        bytes32 encBal = keccak256(
            abi.encodePacked(account, balanceOf(account), _nonce++)
        );
        _encryptedBalances[account] = encBal;
        emit EncryptedBalanceUpdated(account, encBal);
    }
}
