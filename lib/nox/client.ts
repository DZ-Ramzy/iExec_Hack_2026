import type { StrategyConfig, ExecutionResult } from "@/types/strategy";

/**
 * Interface that both the mock and real NOX client must satisfy.
 * Swapping mock for real NOX requires zero changes to calling code.
 */
export interface NOXClient {
  /**
   * Encrypt a strategy config before submission to the TEE.
   * In real NOX this would use the enclave's public key.
   */
  encryptConfig(config: StrategyConfig): Promise<string>;

  /**
   * Execute the strategy inside the confidential environment.
   * Accepts the encrypted config produced by encryptConfig().
   * Returns a signed execution result.
   */
  execute(encryptedConfig: string): Promise<ExecutionResult>;

  /**
   * Verify the execution result signature.
   * In real NOX this validates the TEE attestation signature.
   */
  verifyResult(result: ExecutionResult): Promise<boolean>;
}

/**
 * Factory that returns the appropriate NOX client based on NOX_MODE env var.
 * Currently only "mock" is supported. Real NOX integration is deferred.
 */
export function createNOXClient(): NOXClient {
  const mode = process.env.NOX_MODE;

  if (mode === "mock" || !mode) {
    // Lazy import to avoid bundling mock in production
    const { createMockNOXClient } = require("./mock") as typeof import("./mock");
    return createMockNOXClient();
  }

  throw new Error(
    `NOX_MODE="${mode}" is not supported. Set NOX_MODE=mock for MVP. ` +
    "Real NOX integration requires the iExec NOX SDK."
  );
}
