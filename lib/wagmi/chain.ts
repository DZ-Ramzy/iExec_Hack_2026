import type { Chain } from "viem";
import { arbitrumSepolia } from "wagmi/chains";

const rpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL ||
  process.env.ARBITRUM_SEPOLIA_RPC_URL ||
  arbitrumSepolia.rpcUrls.default.http[0];

const explorerUrl =
  process.env.NEXT_PUBLIC_BLOCK_EXPLORER_URL ||
  arbitrumSepolia.blockExplorers.default.url;

export const appChain: Chain = {
  ...arbitrumSepolia,
  id: Number(process.env.NEXT_PUBLIC_CHAIN_ID || arbitrumSepolia.id),
  name: process.env.NEXT_PUBLIC_CHAIN_NAME || arbitrumSepolia.name,
  rpcUrls: {
    default: { http: [rpcUrl] },
    public: { http: [rpcUrl] },
  },
  blockExplorers: {
    default: {
      name: arbitrumSepolia.blockExplorers.default.name,
      url: explorerUrl,
    },
  },
};
