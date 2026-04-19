import { expect } from "chai";
import { ethers } from "hardhat";
import type { VaultCore, MockUSDC, VaultShareToken } from "../../typechain-types";

describe("VaultCore", function () {
  let vault: VaultCore;
  let token: VaultShareToken;
  let usdc: MockUSDC;
  let owner: Awaited<ReturnType<typeof ethers.getSigner>>;
  let alice: Awaited<ReturnType<typeof ethers.getSigner>>;
  let executor: Awaited<ReturnType<typeof ethers.getSigner>>;
  let nonExecutor: Awaited<ReturnType<typeof ethers.getSigner>>;

  const DEPOSIT_AMOUNT = 100_000_000n; // 100 USDC (6 decimals)

  beforeEach(async function () {
    [owner, alice, executor, nonExecutor] = await ethers.getSigners();

    const USDCFactory = await ethers.getContractFactory("MockUSDC");
    usdc = await USDCFactory.deploy() as MockUSDC;
    await usdc.waitForDeployment();

    const TokenFactory = await ethers.getContractFactory("VaultShareToken");
    token = await TokenFactory.deploy("Vault Share", "vSHARE", 6) as VaultShareToken;
    await token.waitForDeployment();

    const VaultFactory = await ethers.getContractFactory("VaultCore");
    vault = await VaultFactory.deploy(
      await usdc.getAddress(),
      await token.getAddress(),
      executor.address
    ) as VaultCore;
    await vault.waitForDeployment();

    // Transfer share token ownership to vault so it can mint/burn
    await token.transferOwnership(await vault.getAddress());

    // Mint USDC to alice for testing
    await usdc.mint(alice.address, DEPOSIT_AMOUNT * 10n);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Deposit
  // ──────────────────────────────────────────────────────────────────────────

  describe("deposit", function () {
    it("first deposit mints shares 1:1", async function () {
      await usdc.connect(alice).approve(await vault.getAddress(), DEPOSIT_AMOUNT);
      await vault.connect(alice).deposit(DEPOSIT_AMOUNT);

      expect(await token.balanceOf(alice.address)).to.equal(DEPOSIT_AMOUNT);
      expect(await vault.totalAssets()).to.equal(DEPOSIT_AMOUNT);
      expect(await vault.totalShares()).to.equal(DEPOSIT_AMOUNT);
    });

    it("second deposit uses ratio", async function () {
      await usdc.connect(alice).approve(await vault.getAddress(), DEPOSIT_AMOUNT * 2n);
      await vault.connect(alice).deposit(DEPOSIT_AMOUNT);
      await vault.connect(alice).deposit(DEPOSIT_AMOUNT);

      // Both deposits should result in equal shares since ratio stays 1:1
      expect(await vault.totalAssets()).to.equal(DEPOSIT_AMOUNT * 2n);
      expect(await vault.totalShares()).to.equal(DEPOSIT_AMOUNT * 2n);
    });

    it("reverts with zero amount", async function () {
      await expect(vault.connect(alice).deposit(0n)).to.be.revertedWith("VaultCore: zero amount");
    });

    it("reverts without approval", async function () {
      await expect(vault.connect(alice).deposit(DEPOSIT_AMOUNT)).to.be.reverted;
    });

    it("emits Deposited event", async function () {
      await usdc.connect(alice).approve(await vault.getAddress(), DEPOSIT_AMOUNT);
      await expect(vault.connect(alice).deposit(DEPOSIT_AMOUNT))
        .to.emit(vault, "Deposited")
        .withArgs(alice.address, DEPOSIT_AMOUNT, DEPOSIT_AMOUNT);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Withdraw
  // ──────────────────────────────────────────────────────────────────────────

  describe("withdraw", function () {
    beforeEach(async function () {
      await usdc.connect(alice).approve(await vault.getAddress(), DEPOSIT_AMOUNT);
      await vault.connect(alice).deposit(DEPOSIT_AMOUNT);
    });

    it("burns shares and returns assets", async function () {
      const sharesBefore = await token.balanceOf(alice.address);
      const usdcBefore = await usdc.balanceOf(alice.address);

      await vault.connect(alice).withdraw(sharesBefore);

      expect(await token.balanceOf(alice.address)).to.equal(0n);
      expect(await usdc.balanceOf(alice.address)).to.equal(usdcBefore + DEPOSIT_AMOUNT);
      expect(await vault.totalAssets()).to.equal(0n);
      expect(await vault.totalShares()).to.equal(0n);
    });

    it("partial withdraw", async function () {
      const half = DEPOSIT_AMOUNT / 2n;
      await vault.connect(alice).withdraw(half);

      expect(await token.balanceOf(alice.address)).to.equal(DEPOSIT_AMOUNT - half);
      expect(await vault.totalAssets()).to.equal(DEPOSIT_AMOUNT - half);
    });

    it("reverts with zero shares", async function () {
      await expect(vault.connect(alice).withdraw(0n)).to.be.revertedWith("VaultCore: zero shares");
    });

    it("reverts with insufficient shares", async function () {
      const tooMany = DEPOSIT_AMOUNT * 2n;
      await expect(vault.connect(alice).withdraw(tooMany)).to.be.revertedWith(
        "VaultCore: insufficient shares"
      );
    });

    it("emits Withdrawn event", async function () {
      const shares = await token.balanceOf(alice.address);
      await expect(vault.connect(alice).withdraw(shares))
        .to.emit(vault, "Withdrawn")
        .withArgs(alice.address, shares, DEPOSIT_AMOUNT);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Settle
  // ──────────────────────────────────────────────────────────────────────────

  describe("settle", function () {
    const resultHash = ethers.keccak256(ethers.toUtf8Bytes("test-result"));
    const newAPY = 500n; // 5.00%

    it("executor can settle", async function () {
      await vault.connect(executor).settle(resultHash, newAPY);
      expect(await vault.currentAPY()).to.equal(newAPY);
    });

    it("emits StrategySettled event", async function () {
      const tx = await vault.connect(executor).settle(resultHash, newAPY);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt!.blockNumber);
      await expect(vault.connect(executor).settle(resultHash, newAPY))
        .to.emit(vault, "StrategySettled")
        .withArgs(resultHash, newAPY, block!.timestamp + 1, executor.address);
    });

    it("non-executor cannot settle", async function () {
      await expect(
        vault.connect(nonExecutor).settle(resultHash, newAPY)
      ).to.be.revertedWith("VaultCore: not executor");
    });

    it("reverts with empty result hash", async function () {
      await expect(
        vault.connect(executor).settle(ethers.ZeroHash, newAPY)
      ).to.be.revertedWith("VaultCore: empty result");
    });

    it("owner can update executor", async function () {
      await vault.setExecutor(nonExecutor.address);
      await vault.connect(nonExecutor).settle(resultHash, newAPY);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Share math
  // ──────────────────────────────────────────────────────────────────────────

  describe("share math", function () {
    it("convertToShares returns amount when pool empty", async function () {
      expect(await vault.convertToShares(1000n)).to.equal(1000n);
    });

    it("convertToAssets returns 0 when no shares", async function () {
      expect(await vault.convertToAssets(1000n)).to.equal(0n);
    });

    it("roundtrip: deposit then previewWithdraw matches", async function () {
      await usdc.connect(alice).approve(await vault.getAddress(), DEPOSIT_AMOUNT);
      await vault.connect(alice).deposit(DEPOSIT_AMOUNT);

      const shares = await token.balanceOf(alice.address);
      const preview = await vault.previewWithdraw(shares);
      expect(preview).to.equal(DEPOSIT_AMOUNT);
    });
  });
});
