import {
  type Address,
  type PublicClient,
  type WalletClient,
  parseAbi,
} from "viem";
import { ERC20_ABI } from "./abis";

const erc20Abi = parseAbi(ERC20_ABI);

export async function getTokenBalance(
  publicClient: PublicClient,
  tokenAddress: Address,
  owner: Address
): Promise<bigint> {
  return publicClient.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [owner],
  }) as Promise<bigint>;
}

export async function getAllowance(
  publicClient: PublicClient,
  tokenAddress: Address,
  owner: Address,
  spender: Address
): Promise<bigint> {
  return publicClient.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "allowance",
    args: [owner, spender],
  }) as Promise<bigint>;
}

export async function approveToken(
  walletClient: WalletClient,
  publicClient: PublicClient,
  tokenAddress: Address,
  spender: Address,
  amount: bigint
): Promise<`0x${string}`> {
  const account = walletClient.account;
  if (!account) throw new Error("No account connected");

  const hash = await walletClient.writeContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "approve",
    args: [spender, amount],
    account,
    chain: walletClient.chain ?? null,
  });

  await publicClient.waitForTransactionReceipt({ hash });
  return hash;
}
