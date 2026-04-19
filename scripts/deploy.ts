import { ethers, network } from "hardhat";
import fs from "fs";
import path from "path";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function main() {
  const [deployer] = await ethers.getSigners();
  const assetAddress = requireEnv("VAULT_ASSET_ADDRESS");
  const executorAddress = requireEnv("VAULT_EXECUTOR_ADDRESS");

  console.log("Deploying with account:", deployer.address);
  console.log("Underlying asset:", assetAddress);
  console.log("Executor:", executorAddress);

  const asset = await ethers.getContractAt(
    [
      "function decimals() view returns (uint8)",
      "function symbol() view returns (string)",
    ],
    assetAddress
  );

  const assetDecimals = Number(await asset.decimals());
  const assetSymbol = await asset.symbol();

  const TokenFactory = await ethers.getContractFactory("VaultShareToken");
  const token = await TokenFactory.deploy(
    `Strategy Vault Share (${assetSymbol})`,
    `sv${assetSymbol}`,
    assetDecimals
  );
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("VaultShareToken deployed:", tokenAddress);

  const VaultFactory = await ethers.getContractFactory("VaultCore");
  const vault = await VaultFactory.deploy(assetAddress, tokenAddress, executorAddress);
  await vault.waitForDeployment();
  const vaultAddress = await vault.getAddress();
  console.log("VaultCore deployed:", vaultAddress);

  await token.transferOwnership(vaultAddress);
  console.log("VaultShareToken ownership transferred to VaultCore");

  const chainId = Number((await ethers.provider.getNetwork()).chainId);
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) fs.mkdirSync(deploymentsDir);

  const deployment = {
    network: network.name,
    chainId,
    deployer: deployer.address,
    executor: executorAddress,
    asset: {
      address: assetAddress,
      symbol: assetSymbol,
      decimals: assetDecimals,
    },
    contracts: {
      VaultShareToken: tokenAddress,
      VaultCore: vaultAddress,
    },
    abis: {
      VaultShareToken: (await ethers.getContractFactory("VaultShareToken")).interface.formatJson(),
      VaultCore: (await ethers.getContractFactory("VaultCore")).interface.formatJson(),
    },
  };

  const deploymentsPath = path.join(deploymentsDir, `${network.name}.json`);
  fs.writeFileSync(deploymentsPath, JSON.stringify(deployment, null, 2));
  console.log("Deployments written to:", deploymentsPath);

  const envContent = [
    `NEXT_PUBLIC_VAULT_ADDRESS=${vaultAddress}`,
    `NEXT_PUBLIC_USDC_ADDRESS=${assetAddress}`,
    `NEXT_PUBLIC_SHARE_TOKEN_ADDRESS=${tokenAddress}`,
    `NEXT_PUBLIC_CHAIN_ID=${chainId}`,
    `NEXT_PUBLIC_ASSET_DECIMALS=${assetDecimals}`,
    `NEXT_PUBLIC_ASSET_SYMBOL=${assetSymbol}`,
  ].join("\n") + "\n";

  const envPath = path.join(__dirname, "..", ".env.local.generated");
  fs.writeFileSync(envPath, envContent);
  console.log("Contract addresses written to .env.local.generated");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
