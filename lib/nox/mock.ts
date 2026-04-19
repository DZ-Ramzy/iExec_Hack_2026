import { keccak256, toHex } from "viem";
import type { NOXClient } from "./client";
import type { StrategyConfig, ExecutionResult } from "@/types/strategy";

/**
 * Mock NOX client for MVP.
 *
 * Simulates TEE execution with:
 * - base64 "encryption" of strategy config
 * - 2-second execution delay (mimics enclave cold start)
 * - deterministic resultHash derived from config content
 * - fixed mock signature (not cryptographically valid)
 *
 * Interface is identical to the real NOX client — swap by updating NOX_MODE.
 */
export function createMockNOXClient(): NOXClient {
  return {
    async encryptConfig(config: StrategyConfig): Promise<string> {
      // Simulate TEE public-key encryption with base64 encoding
      const json = JSON.stringify(config);
      return Buffer.from(json).toString("base64");
    },

    async execute(encryptedConfig: string): Promise<ExecutionResult> {
      // Simulate enclave execution delay
      await new Promise<void>((resolve) => setTimeout(resolve, 2000));

      const decoded = JSON.parse(
        Buffer.from(encryptedConfig, "base64").toString("utf-8")
      ) as StrategyConfig;

      // Deterministic result hash based on config content
      const resultHash = keccak256(toHex(encryptedConfig));

      // Simulated APY: use targetAPY ± small random variance
      const variance = Math.floor((Math.random() - 0.5) * 200); // ±1%
      const reportedAPY = Math.max(100, decoded.targetAPY + variance);

      // Simulated PnL: positive for conservative, variable for others
      const pnlBps =
        decoded.riskLevel === "conservative"
          ? Math.floor(Math.random() * 200) + 50
          : Math.floor((Math.random() - 0.3) * 600);

      return {
        strategyId: decoded.id,
        resultHash,
        reportedAPY,
        pnlBps,
        executedAt: Math.floor(Date.now() / 1000),
        // Mock signature: 65 bytes (130 hex chars) + 0x prefix
        mockSignature: ("0x" + "a".repeat(130)) as `0x${string}`,
      };
    },

    async verifyResult(result: ExecutionResult): Promise<boolean> {
      // Mock verification: check signature is the expected length (65 bytes = 132 chars with 0x)
      return (
        result.mockSignature.startsWith("0x") &&
        result.mockSignature.length === 132
      );
    },
  };
}
