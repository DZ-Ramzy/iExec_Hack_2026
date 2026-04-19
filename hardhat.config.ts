import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

// Use separate tsconfig for Hardhat to stay in CommonJS mode
// (Next.js tsconfig uses module: esnext which breaks hardhat-ethers import)
const tsNodeConfig = { project: "./tsconfig.hardhat.json" };
// @ts-ignore — ts-node register config via HRE
if (typeof process !== "undefined") {
  process.env["TS_NODE_PROJECT"] = "./tsconfig.hardhat.json";
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    arbitrumSepolia: {
      url: process.env.ARBITRUM_SEPOLIA_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc",
      chainId: 421614,
      accounts: process.env.DEPLOYER_PRIVATE_KEY
        ? [process.env.DEPLOYER_PRIVATE_KEY]
        : [],
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./contracts/test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};

export default config;
