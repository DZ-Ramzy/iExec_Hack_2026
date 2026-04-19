import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // ── 1. Deploy MockUSDC ──────────────────────────────────────────────────
  const USDCFactory = await ethers.getContractFactory("MockUSDC");
  const usdc = await USDCFactory.deploy();
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("MockUSDC deployed:", usdcAddress);

  // ── 2. Deploy ConfidentialToken ─────────────────────────────────────────
  const TokenFactory = await ethers.getContractFactory("ConfidentialToken");
  const token = await TokenFactory.deploy("Vault Share", "vSHARE");
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("ConfidentialToken deployed:", tokenAddress);

  // ── 3. Deploy VaultCore ─────────────────────────────────────────────────
  // executor = deployer for local dev; update via setExecutor() if needed
  const VaultFactory = await ethers.getContractFactory("VaultCore");
  const vault = await VaultFactory.deploy(usdcAddress, tokenAddress, deployer.address);
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("VaultCore deployed:", vaultAddress);

  // ── 4. Transfer ConfidentialToken ownership to VaultCore ────────────────
  await token.transferOwnership(vaultAddress);
  console.log("ConfidentialToken ownership transferred to VaultCore");

  // ── 5. Mint 10,000 USDC to deployer for testing ─────────────────────────
  const mintAmount = 10_000_000_000n; // 10,000 USDC (6 decimals)
  await usdc.mint(deployer.address, mintAmount);
  console.log("Minted 10,000 USDC to deployer");

  // ── 6. Write deployments JSON ───────────────────────────────────────────
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir);

  const deployment = {
    network: "localhost",
    chainId: 31337,
    deployer: deployer.address,
    contracts: {
      MockUSDC: usdcAddress,
      ConfidentialToken: tokenAddress,
      VaultCore: vaultAddress,
    },
    abis: {
      MockUSDC: (await ethers.getContractFactory("MockUSDC")).interface.formatJson(),
      ConfidentialToken: (await ethers.getContractFactory("ConfidentialToken")).interface.formatJson(),
      VaultCore: (await ethers.getContractFactory("VaultCore")).interface.formatJson(),
    },
  };

  const deploymentsPath = path.join(deploymentsDir, "localhost.json");
  fs.writeFileSync(deploymentsPath, JSON.stringify(deployment, null, 2));
  console.log("Deployments written to:", deploymentsPath);

  // ── 7. Write .env.local with contract addresses ─────────────────────────
  const envContent = [
    `NEXT_PUBLIC_VAULT_ADDRESS=${vaultAddress}`,
    `NEXT_PUBLIC_USDC_ADDRESS=${usdcAddress}`,
    `NEXT_PUBLIC_SHARE_TOKEN_ADDRESS=${tokenAddress}`,
    `NEXT_PUBLIC_CHAIN_ID=31337`,
  ].join("\n") + "\n";

  const envPath = path.join(__dirname, "..", ".env.local.generated");
  fs.writeFileSync(envPath, envContent);
  console.log("Contract addresses written to .env.local.generated");
  console.log("\n⚠️  Copy .env.local.generated content into your .env.local file");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
