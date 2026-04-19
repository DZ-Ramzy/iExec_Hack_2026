import { createConfig } from "@privy-io/wagmi";
import { http } from "wagmi";
import { appChain } from "./chain";

export const wagmiConfig = createConfig({
  chains: [appChain],
  transports: {
    [appChain.id]: http(appChain.rpcUrls.default.http[0]),
  },
});
