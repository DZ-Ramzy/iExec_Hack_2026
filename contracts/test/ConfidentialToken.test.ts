import { expect } from "chai";
import { ethers } from "hardhat";
import type { ConfidentialToken } from "../../typechain-types";

describe("ConfidentialToken", function () {
  let token: ConfidentialToken;
  let owner: Awaited<ReturnType<typeof ethers.getSigner>>;
  let alice: Awaited<ReturnType<typeof ethers.getSigner>>;
  let nonOwner: Awaited<ReturnType<typeof ethers.getSigner>>;

  beforeEach(async function () {
    [owner, alice, nonOwner] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("ConfidentialToken");
    token = await factory.deploy("Vault Share", "vSHARE") as ConfidentialToken;
    await token.waitForDeployment();
  });

  it("deploys with correct name and symbol", async function () {
    expect(await token.name()).to.equal("Vault Share");
    expect(await token.symbol()).to.equal("vSHARE");
  });

  it("owner can mint shares", async function () {
    await token.mint(alice.address, 1000n);
    expect(await token.balanceOf(alice.address)).to.equal(1000n);
  });

  it("non-owner cannot mint", async function () {
    await expect(
      token.connect(nonOwner).mint(alice.address, 1000n)
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("owner can burn shares", async function () {
    await token.mint(alice.address, 1000n);
    await token.burn(alice.address, 400n);
    expect(await token.balanceOf(alice.address)).to.equal(600n);
  });

  it("minting updates encryptedBalance", async function () {
    const before = await token.encryptedBalanceOf(alice.address);
    await token.mint(alice.address, 1000n);
    const after = await token.encryptedBalanceOf(alice.address);
    expect(after).to.not.equal(before);
    expect(after).to.not.equal(ethers.ZeroHash);
  });

  it("burning updates encryptedBalance", async function () {
    await token.mint(alice.address, 1000n);
    const before = await token.encryptedBalanceOf(alice.address);
    await token.burn(alice.address, 500n);
    const after = await token.encryptedBalanceOf(alice.address);
    expect(after).to.not.equal(before);
  });

  it("transfer is blocked", async function () {
    await token.mint(alice.address, 1000n);
    await expect(
      token.connect(alice).transfer(nonOwner.address, 100n)
    ).to.be.revertedWith("ConfidentialToken: non-transferable");
  });

  it("emits EncryptedBalanceUpdated on mint", async function () {
    const tx = await token.mint(alice.address, 1000n);
    const receipt = await tx.wait();
    const iface = token.interface;
    const log = receipt!.logs.find(
      (l) => l.topics[0] === iface.getEvent("EncryptedBalanceUpdated")!.topicHash
    );
    expect(log).to.not.be.undefined;
    const encBal = await token.encryptedBalanceOf(alice.address);
    expect(encBal).to.not.equal(ethers.ZeroHash);
  });
});
