import { createConfig } from "@privy-io/wagmi";
import { hardhat } from "wagmi/chains";
import { http } from "wagmi";

export const wagmiConfig = createConfig({
  chains: [hardhat],
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
});
