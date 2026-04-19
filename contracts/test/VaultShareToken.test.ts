import { expect } from "chai";
import { ethers } from "hardhat";
import type { VaultShareToken } from "../../typechain-types";

describe("VaultShareToken", function () {
  let token: VaultShareToken;
  let owner: Awaited<ReturnType<typeof ethers.getSigner>>;
  let alice: Awaited<ReturnType<typeof ethers.getSigner>>;
  let nonOwner: Awaited<ReturnType<typeof ethers.getSigner>>;

  beforeEach(async function () {
    [owner, alice, nonOwner] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("VaultShareToken");
    token = await factory.deploy("Vault Share", "vSHARE", 6) as VaultShareToken;
    await token.waitForDeployment();
  });

  it("deploys with the configured metadata", async function () {
    expect(await token.name()).to.equal("Vault Share");
    expect(await token.symbol()).to.equal("vSHARE");
    expect(await token.decimals()).to.equal(6);
  });

  it("owner can mint shares", async function () {
    await token.mint(alice.address, 1_000_000n);
    expect(await token.balanceOf(alice.address)).to.equal(1_000_000n);
  });

  it("owner can burn shares", async function () {
    await token.mint(alice.address, 1_000_000n);
    await token.burn(alice.address, 400_000n);
    expect(await token.balanceOf(alice.address)).to.equal(600_000n);
  });

  it("non-owner cannot mint", async function () {
    await expect(
      token.connect(nonOwner).mint(alice.address, 1_000_000n)
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("supports transfers between holders", async function () {
    await token.mint(alice.address, 1_000_000n);
    await token.connect(alice).transfer(nonOwner.address, 250_000n);
    expect(await token.balanceOf(nonOwner.address)).to.equal(250_000n);
  });
});
